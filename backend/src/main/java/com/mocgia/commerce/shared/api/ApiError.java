package com.mocgia.commerce.shared.api;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

public record ApiError(ErrorBody error) {
    public record ErrorBody(
            String code,
            String message,
            @JsonProperty("field_errors") @JsonInclude(JsonInclude.Include.NON_EMPTY) List<FieldError> fieldErrors,
            @JsonProperty("correlation_id") String correlationId) {}

    public record FieldError(String field, String code) {}
}
