[CmdletBinding()]
param(
    [string]$AdminApiBase = 'http://127.0.0.1:8083/api/v1/admin'
)

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'

$script:WebSession = New-Object Microsoft.PowerShell.Commands.WebRequestSession
$script:AccessToken = $null
$script:PreAuthToken = $null
$script:AccessTokenExpiresAt = [DateTimeOffset]::MinValue
$script:CsrfToken = $null
$script:Stage = 'initialization'
$script:CompletedActions = 0

$expectedProductCategory = [ordered]@{
    'ghe-go-qa-1796669945793' = 'QA-CAT-1796669945793'
    'ghe-go-qa-1796670648387' = 'QA-CAT-1796670648387'
    'ghe-go-qa-1796672063983' = 'QA-CAT-1796672063983'
    'ghe-go-qa-1796672154735' = 'QA-CAT-1796672154735'
    'ghe-go-qa-1796672192923' = 'QA-CAT-1796672192923'
    'ghe-go-qa-1796672260082' = 'QA-CAT-1796672260082'
    'ghe-go-qa-1796673531408' = 'QA-CAT-1796673531408'
    'ghe-go-qa-1796702558254' = 'QA-CAT-1796702558254'
}
$emptyCategoryCodes = @(
    'C27CD8D89',
    'QA-CAT-1796668946889',
    'QA-CAT-1796669822053'
)
$occupiedCategoryCodes = @($expectedProductCategory.Values | Sort-Object -Unique)
$expectedQaCategoryCodes = @($emptyCategoryCodes + $occupiedCategoryCodes | Sort-Object -Unique)

function Get-Data($response) {
    if ($null -eq $response -or $null -eq $response.data) {
        throw 'Admin API returned an unexpected response envelope.'
    }
    return $response.data
}

function Get-HttpStatus($exception) {
    try { return [int]$exception.Response.StatusCode } catch { return 0 }
}

function Invoke-Api {
    param(
        [Parameter(Mandatory)][string]$Method,
        [Parameter(Mandatory)][string]$Path,
        [object]$Body,
        [switch]$UsePreAuth,
        [switch]$SkipRefresh
    )

    if (-not $SkipRefresh -and $script:AccessToken -and $script:AccessTokenExpiresAt -le [DateTimeOffset]::Now.AddSeconds(45)) {
        $script:Stage = 'refresh session'
        $refreshed = Invoke-Api -Method POST -Path '/auth/refresh' -SkipRefresh
        $data = Get-Data $refreshed
        if ($data.status -ne 'AUTHENTICATED' -or -not $data.accessToken) {
            throw 'Admin session refresh was rejected; no further cleanup actions were attempted.'
        }
        $script:AccessToken = [string]$data.accessToken
        $script:AccessTokenExpiresAt = [DateTimeOffset]::Now.AddSeconds([int]$data.expiresIn)
    }

    $headers = @{}
    if ($script:CsrfToken -and $Method -notin @('GET','HEAD','OPTIONS')) {
        $headers['X-XSRF-TOKEN'] = $script:CsrfToken
    }
    if ($UsePreAuth -and $script:PreAuthToken) {
        $headers.Authorization = "Bearer $($script:PreAuthToken)"
    } elseif ($script:AccessToken) {
        $headers.Authorization = "Bearer $($script:AccessToken)"
    }

    $params = @{
        Method = $Method
        Uri = ($AdminApiBase.TrimEnd('/') + $Path)
        WebSession = $script:WebSession
        Headers = $headers
        ErrorAction = 'Stop'
    }
    if ($null -ne $Body) {
        $params.ContentType = 'application/json; charset=utf-8'
        $params.Body = ConvertTo-Json -InputObject $Body -Depth 12 -Compress
    }
    try {
        return Invoke-RestMethod @params
    } catch {
        $status = Get-HttpStatus $_.Exception
        throw "Admin API request $Method $Path failed (HTTP $status). Response details and credentials are intentionally omitted."
    }
}

function Get-CatalogSnapshot {
    $categories = @(Get-Data (Invoke-Api -Method GET -Path '/categories?includeArchived=true'))
    $productsResponse = Get-Data (Invoke-Api -Method GET -Path '/products?page=0&pageSize=100')
    $products = @($productsResponse.items)
    if ([int]$productsResponse.total -gt $products.Count) {
        throw 'The product list exceeded the safe verification page size; cleanup stopped before mutation.'
    }
    $publicApiBase = $AdminApiBase.TrimEnd('/') -replace '/admin$', ''
    $storefront = Get-Data (Invoke-RestMethod -Method GET -Uri ($publicApiBase + '/products?q=qa') -WebSession $script:WebSession -ErrorAction Stop)
    return [pscustomobject]@{
        Categories = $categories
        Products = $products
        ProductTotal = [int]$productsResponse.total
        StorefrontQaTotal = [int]$storefront.pagination.totalItems
    }
}

function Get-DatabaseHistorySnapshot {
    $sql = "BEGIN TRANSACTION READ ONLY; SELECT current_database() || '|' || (SELECT count(*) FROM commerce_order)::text || '|' || (SELECT count(*) FROM order_item)::text || '|' || (SELECT count(*) FROM inventory_reservation)::text || '|' || (SELECT count(*) FROM inventory_ledger)::text || '|' || (SELECT count(*) FROM inventory_adjustment_request)::text || '|' || (SELECT count(*) FROM inventory_balance)::text || '|' || (SELECT count(*) FROM pg_stat_activity WHERE datname=current_database() AND usename='mg018b_app' AND application_name='PostgreSQL JDBC Driver')::text; ROLLBACK;"
    $output = @(& docker exec $PostgresContainer psql -X -qAt -v ON_ERROR_STOP=1 -U mocgia -d $DatabaseName -c $sql 2>$null)
    if ($LASTEXITCODE -ne 0 -or $output.Count -ne 1) {
        throw 'Read-only QA database verification failed; no cleanup mutations were attempted.'
    }
    $fields = ([string]$output[0]).Split('|')
    if ($fields.Count -ne 8 -or $fields[0] -ne $DatabaseName -or [int]$fields[7] -lt 1) {
        throw 'The selected PostgreSQL database is not the approved mg018b_qa4 database.'
    }
    return [pscustomobject]@{
        Database = $fields[0]
        Orders = [long]$fields[1]
        OrderItems = [long]$fields[2]
        Reservations = [long]$fields[3]
        InventoryLedger = [long]$fields[4]
        InventoryAdjustments = [long]$fields[5]
        InventoryBalances = [long]$fields[6]
        BackendConnections = [int]$fields[7]
    }
}

function Assert-QaAllowlist($snapshot) {
    $qaProducts = @($snapshot.Products | Where-Object { $_.slug -like 'ghe-go-qa-*' })
    $actualProductSlugs = @($qaProducts | ForEach-Object { [string]$_.slug } | Sort-Object)
    $expectedProductSlugs = @($expectedProductCategory.Keys | Sort-Object)
    if (Compare-Object $expectedProductSlugs $actualProductSlugs) {
        throw 'The QA product set differs from the approved eight-product allowlist; no mutation was performed.'
    }

    $qaCategories = @($snapshot.Categories | Where-Object { $_.code -like 'QA-CAT-*' -or $_.code -eq 'C27CD8D89' })
    $actualCategoryCodes = @($qaCategories | ForEach-Object { [string]$_.code } | Sort-Object -Unique)
    $unexpectedCodes = @($actualCategoryCodes | Where-Object { $_ -notin $expectedQaCategoryCodes })
    $missingOccupied = @($occupiedCategoryCodes | Where-Object { $_ -notin $actualCategoryCodes })
    if ($unexpectedCodes.Count -gt 0 -or $missingOccupied.Count -gt 0) {
        throw 'The QA category set differs from the approved allowlist; no mutation was performed.'
    }

    foreach ($product in $qaProducts) {
        $expectedCode = $expectedProductCategory[[string]$product.slug]
        $category = $qaCategories | Where-Object { $_.id -eq $product.categoryId } | Select-Object -First 1
        if ($null -eq $category -or $category.code -ne $expectedCode) {
            throw "QA product $($product.slug) is not attached to its verified QA category; no mutation was performed."
        }
        if ($product.status -notin @('PUBLISHED','DRAFT','ARCHIVED')) {
            throw "QA product $($product.slug) has an unapproved lifecycle status; no mutation was performed."
        }
    }

    foreach ($category in $qaCategories) {
        if ($category.status -notin @('ACTIVE','ARCHIVED')) {
            throw "QA category $($category.code) has an unapproved status; no mutation was performed."
        }
        $children = @($snapshot.Categories | Where-Object { $_.parentId -eq $category.id })
        if ($category.code -in $emptyCategoryCodes) {
            $references = @($snapshot.Products | Where-Object { $_.categoryId -eq $category.id })
            if ($children.Count -gt 0 -or $references.Count -gt 0) {
                throw "Approved empty QA category $($category.code) now has references; no mutation was performed."
            }
        } else {
            $expectedProduct = $qaProducts | Where-Object { $_.categoryId -eq $category.id }
            if (@($expectedProduct).Count -ne 1) {
                throw "QA category $($category.code) no longer has its one approved QA product; no mutation was performed."
            }
        }
    }

    $missingEmpty = @($emptyCategoryCodes | Where-Object { $_ -notin $actualCategoryCodes })
    return [pscustomobject]@{ Products = $qaProducts; Categories = $qaCategories; MissingEmptyCategories = $missingEmpty }
}

function Write-Snapshot($label, $snapshot, $qa) {
    $published = @($qa.Products | Where-Object status -eq 'PUBLISHED').Count
    $draft = @($qa.Products | Where-Object status -eq 'DRAFT').Count
    $archived = @($qa.Products | Where-Object status -eq 'ARCHIVED').Count
    $activeQaCategories = @($qa.Categories | Where-Object status -eq 'ACTIVE').Count
    $archivedQaCategories = @($qa.Categories | Where-Object status -eq 'ARCHIVED').Count
    Write-Host "$label totals: products=$($snapshot.ProductTotal), categories=$($snapshot.Categories.Count)"
    Write-Host "$label QA: products=$($qa.Products.Count) (PUBLISHED=$published, DRAFT=$draft, ARCHIVED=$archived); categories=$($qa.Categories.Count) (ACTIVE=$activeQaCategories, ARCHIVED=$archivedQaCategories)"
    Write-Host "$label Storefront QA results: $($snapshot.StorefrontQaTotal)"
}

try {
    $AdminApiBase = $AdminApiBase.TrimEnd('/')
    if ($AdminApiBase -notmatch '^https?://(127\.0\.0\.1|localhost)(:\d+)?/api/v1/admin$') {
        throw 'Cleanup is restricted to a local Admin API URL ending in /api/v1/admin.'
    }
    $publicApiBase = $AdminApiBase -replace '/admin$', ''
    $PostgresContainer = 'mocgia-dev-postgres-1'
    $DatabaseName = 'mg018b_qa4'

    $script:Stage = 'CSRF initialization'
    $csrfResponse = Invoke-RestMethod -Method GET -Uri ($publicApiBase + '/auth/csrf') -WebSession $script:WebSession -ErrorAction Stop
    $script:CsrfToken = [string](Get-Data $csrfResponse).token
    if (-not $script:CsrfToken) { throw 'Could not initialize the Admin API CSRF token.' }

    $email = (Read-Host 'Admin email').Trim()
    if ($email -notmatch '^[^\s@]+@[^\s@]+\.[^\s@]+$') { throw 'The Admin email format is invalid.' }
    $securePassword = Read-Host 'Admin password' -AsSecureString
    if ($null -eq $securePassword -or $securePassword.Length -eq 0) { throw 'An Admin password is required.' }

    $passwordPointer = [IntPtr]::Zero
    $passwordText = $null
    $loginBody = $null
    try {
        $passwordPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)
        $passwordText = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($passwordPointer)
        $loginBody = @{ email = $email; password = $passwordText }
        $script:Stage = 'Admin login'
        try {
            $loginResponse = Invoke-RestMethod -Method POST -Uri ($AdminApiBase + '/auth/login') -WebSession $script:WebSession -Headers @{ 'X-XSRF-TOKEN' = $script:CsrfToken } -ContentType 'application/json; charset=utf-8' -Body (ConvertTo-Json -InputObject $loginBody -Compress) -ErrorAction Stop
        } catch {
            throw "Admin login failed (HTTP $(Get-HttpStatus $_.Exception)); credentials are not displayed."
        }
    } finally {
        $passwordText = $null
        $loginBody = $null
        if ($passwordPointer -ne [IntPtr]::Zero) { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($passwordPointer) }
        if ($securePassword) { $securePassword.Dispose() }
    }

    $login = Get-Data $loginResponse
    if ($login.status -eq 'MFA_REQUIRED') {
        $script:PreAuthToken = [string]$login.preAuthToken
        if (-not $script:PreAuthToken) { throw 'Admin login requested MFA but returned no pre-auth token.' }
        $secureOtp = Read-Host 'Authenticator code' -AsSecureString
        $otpPointer = [IntPtr]::Zero
        $otp = $null
        try {
            $otpPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secureOtp)
            $otp = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($otpPointer)
            $verifyBody = @{ code = $otp }
            $verifyResponse = Invoke-Api -Method POST -Path '/auth/mfa/verify' -Body $verifyBody -UsePreAuth
            $login = Get-Data $verifyResponse
        } finally {
            $otp = $null
            $verifyBody = $null
            $verifyResponse = $null
            if ($otpPointer -ne [IntPtr]::Zero) { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($otpPointer) }
            if ($secureOtp) { $secureOtp.Dispose() }
            $script:PreAuthToken = $null
        }
    } elseif ($login.status -eq 'MFA_ENROLLMENT_REQUIRED') {
        throw 'This account requires MFA enrollment. Cleanup stopped without changing data; this script will not enroll MFA.'
    }
    if ($login.status -ne 'AUTHENTICATED' -or -not $login.accessToken) {
        throw 'Admin login did not produce an authenticated session; no data changes were made.'
    }
    $script:AccessToken = [string]$login.accessToken
    $script:AccessTokenExpiresAt = [DateTimeOffset]::Now.AddSeconds([int]$login.expiresIn)
    $loginResponse = $null
    $login = $null
    $script:Stage = 'permission check'
    $permissions = Get-Data (Invoke-Api -Method GET -Path '/auth/permissions')
    if ('ADMIN' -notin @($permissions.roles) -or 'admin:catalog:delete' -notin @($permissions.permissions) -or 'admin:catalog:write' -notin @($permissions.permissions)) {
        throw 'Authenticated staff lacks the required ADMIN catalog permissions; no data changes were made.'
    }

    $script:Stage = 'read-only QA preflight'
    $beforeHistory = Get-DatabaseHistorySnapshot
    $before = Get-CatalogSnapshot
    $qa = Assert-QaAllowlist $before
    if ($before.ProductTotal -ne 39 -or $before.Categories.Count -notin @(14,17)) {
        throw 'Product/category totals differ from the verified QA baseline; no mutation was performed.'
    }
    Write-Snapshot 'BEFORE' $before $qa
    Write-Host "BEFORE preserved-history counts ($($beforeHistory.Database)): orders=$($beforeHistory.Orders), order_items=$($beforeHistory.OrderItems), reservations=$($beforeHistory.Reservations), inventory_ledger=$($beforeHistory.InventoryLedger), inventory_adjustments=$($beforeHistory.InventoryAdjustments), inventory_balances=$($beforeHistory.InventoryBalances)"

    Write-Host ''
    Write-Host 'Approved operations:'
    foreach ($product in $qa.Products | Sort-Object slug) {
        $action = if ($product.status -eq 'ARCHIVED') { 'preserve (already archived)' } else { 'archive' }
        Write-Host " - Product $($product.slug): $($product.status) -> $(if($action -eq 'archive'){'ARCHIVED'}else{$action})"
    }
    foreach ($category in ($qa.Categories | Where-Object { $_.code -in $occupiedCategoryCodes } | Sort-Object code)) {
        $action = if ($category.status -eq 'ARCHIVED') { 'already archived; preserve' } else { 'archive' }
        Write-Host " - Category $($category.code): $action"
    }
    foreach ($code in $emptyCategoryCodes) {
        if ($code -in $qa.MissingEmptyCategories) { Write-Host " - Empty category ${code}: already absent" }
        else { Write-Host " - Empty category ${code}: guarded delete" }
    }
    Write-Host ' - Do not move products, create categories, or delete products/business history.'
    Write-Host ' - Verify the public Storefront returns no QA products.'
    Write-Host ''
    $confirmation = Read-Host 'Type CLEANUP QA DATA to continue'
    if ($confirmation -cne 'CLEANUP QA DATA') {
        Write-Host 'Cancelled. No data was changed.'
        exit 0
    }

    $script:Stage = 'archive QA products'
    foreach ($product in $qa.Products) {
        if ($product.status -ne 'ARCHIVED') {
            $null = Invoke-Api -Method POST -Path ("/products/{0}/archive" -f $product.id)
            $script:CompletedActions++
            Write-Host "Archived QA product: $($product.slug)"
        } else {
            Write-Host "Preserved already archived QA product: $($product.slug)"
        }
    }

    $script:Stage = 'archive QA categories'
    foreach ($category in $qa.Categories) {
        if ($category.status -ne 'ARCHIVED') {
            $null = Invoke-Api -Method POST -Path ("/categories/{0}/archive" -f $category.id)
            $script:CompletedActions++
            Write-Host "Archived QA category: $($category.code)"
        } else {
            Write-Host "QA category already archived: $($category.code)"
        }
    }

    $script:Stage = 'delete empty QA categories'
    foreach ($code in $emptyCategoryCodes) {
        if ($code -in $qa.MissingEmptyCategories) {
            Write-Host "Empty QA category already absent: $code"
            continue
        }
        $category = $qa.Categories | Where-Object code -eq $code | Select-Object -First 1
        $null = Invoke-Api -Method DELETE -Path ("/categories/{0}" -f $category.id)
        $script:CompletedActions++
        Write-Host "Deleted empty QA category: $code"
    }

    $script:Stage = 'post-cleanup verification'
    $after = Get-CatalogSnapshot
    $afterQa = Assert-QaAllowlist $after
    $afterHistory = Get-DatabaseHistorySnapshot
    $deletedEmptyCategories = @($qa.Categories | Where-Object { $_.code -in $emptyCategoryCodes }).Count
    if ($after.ProductTotal -ne $before.ProductTotal) { throw 'Product total changed unexpectedly after cleanup.' }
    if ($after.Categories.Count -ne ($before.Categories.Count - $deletedEmptyCategories)) { throw 'Category total does not match the approved empty-category deletions.' }
    if ($afterHistory.Database -ne $beforeHistory.Database -or $afterHistory.Orders -ne $beforeHistory.Orders -or $afterHistory.OrderItems -ne $beforeHistory.OrderItems -or $afterHistory.Reservations -ne $beforeHistory.Reservations -or $afterHistory.InventoryLedger -ne $beforeHistory.InventoryLedger -or $afterHistory.InventoryAdjustments -ne $beforeHistory.InventoryAdjustments -or $afterHistory.InventoryBalances -ne $beforeHistory.InventoryBalances -or $afterHistory.BackendConnections -lt 1) {
        throw 'Order or inventory history counts changed unexpectedly; inspect the QA runtime before any further action.'
    }
    if (@($afterQa.Products | Where-Object status -ne 'ARCHIVED').Count -ne 0) { throw 'At least one QA product is not ARCHIVED.' }
    if (@($afterQa.Categories | Where-Object status -ne 'ARCHIVED').Count -ne 0) { throw 'At least one retained QA category is not ARCHIVED.' }
    if ($afterQa.Categories.Count -ne $occupiedCategoryCodes.Count) { throw 'Retained QA category count does not match the eight approved categories.' }
    if ($after.StorefrontQaTotal -ne 0) { throw 'Storefront still returns QA products.' }
    $defaultCategories = @(Get-Data (Invoke-Api -Method GET -Path '/categories?includeArchived=false'))
    if (@($defaultCategories | Where-Object { $_.code -like 'QA-CAT-*' -or $_.code -eq 'C27CD8D89' }).Count -ne 0) {
        throw 'The Admin API default active-category listing still contains QA categories.'
    }

    Write-Snapshot 'AFTER' $after $afterQa
    Write-Host "AFTER preserved-history counts ($($afterHistory.Database)): orders=$($afterHistory.Orders), order_items=$($afterHistory.OrderItems), reservations=$($afterHistory.Reservations), inventory_ledger=$($afterHistory.InventoryLedger), inventory_adjustments=$($afterHistory.InventoryAdjustments), inventory_balances=$($afterHistory.InventoryBalances)"
    Write-Host "Completed API mutations: $script:CompletedActions"
    Write-Host 'Verification: PASS. QA products are archived, QA categories are archived or deleted as approved, and the Storefront returns zero QA products.'
} catch {
    Write-Host "Cleanup stopped during '$script:Stage'. Completed API mutations: $script:CompletedActions. $_" -ForegroundColor Red
    exit 1
} finally {
    try {
        $refreshCookie = $script:WebSession.Cookies.GetCookies([Uri]$AdminApiBase) | Where-Object Name -eq 'MG_ADMIN_REFRESH' | Select-Object -First 1
        if ($refreshCookie) { $null = Invoke-Api -Method POST -Path '/auth/logout' -SkipRefresh }
    } catch { }
    $script:AccessToken = $null
    $script:PreAuthToken = $null
    $script:CsrfToken = $null
    $login = $null
    $loginResponse = $null
    $verifyResponse = $null
    $verifyBody = $null
    $permissions = $null
    $email = $null
    $passwordText = $null
    $loginBody = $null
}
