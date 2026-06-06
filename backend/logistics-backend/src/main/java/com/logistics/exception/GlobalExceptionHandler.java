package com.logistics.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.logistics.exception.NotFoundException;
import org.springframework.http.HttpStatus;

@RestControllerAdvice
public class GlobalExceptionHandler {

   @ExceptionHandler(Exception.class)
public ResponseEntity<ErrorResponse>
handleException(Exception ex) {

    ex.printStackTrace();

    return ResponseEntity
            .status(HttpStatus.INTERNAL_SERVER_ERROR)
            .body(
                    new ErrorResponse(
                            ex.toString()
                    )
            );
}

@ExceptionHandler(
        NotFoundException.class
)
public ResponseEntity<ErrorResponse>
handleNotFound(
        NotFoundException ex
) {

    return ResponseEntity
            .status(
                    HttpStatus.NOT_FOUND
            )
            .body(
                    new ErrorResponse(
                            ex.getMessage()
                    )
            );
}
}