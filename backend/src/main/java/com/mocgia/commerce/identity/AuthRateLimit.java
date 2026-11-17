package com.mocgia.commerce.identity;

import com.mocgia.commerce.shared.api.ApiException;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

@Component
public class AuthRateLimit {
    private record Window(long started,int count) {}
    private final Map<String,Window> windows=new HashMap<>();
    // shortcut: process-local limits protect one local instance; use shared edge limits before horizontal deployment.
    public synchronized void check(String key,int limit) {
        long now=Instant.now().getEpochSecond();
        windows.entrySet().removeIf(entry -> now-entry.getValue().started()>=60);
        Window current=windows.get(key);
        if((current==null && windows.size()>=10000) || (current!=null && current.count()>=limit))
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS,"RATE_LIMITED","Too many attempts. Please try again later.");
        windows.put(key,new Window(current==null?now:current.started(),current==null?1:current.count()+1));
    }
}
