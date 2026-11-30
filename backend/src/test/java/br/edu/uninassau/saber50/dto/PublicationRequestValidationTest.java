package br.edu.uninassau.saber50.dto;

import static org.junit.jupiter.api.Assertions.assertTrue;

import jakarta.validation.Validation;
import jakarta.validation.Validator;
import java.util.List;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

class PublicationRequestValidationTest {
    private static jakarta.validation.ValidatorFactory factory;
    private static Validator validator;

    @BeforeAll
    static void createValidator() {
        factory = Validation.buildDefaultValidatorFactory();
        validator = factory.getValidator();
    }

    @AfterAll
    static void closeValidator() {
        factory.close();
    }

    @Test
    void rejectsThirdPartyCoverUrls() {
        PublicationRequest request = new PublicationRequest(
                "course", "draft", "Curso seguro", "", "", "", "", "Online",
                "https://track.example/image.png", "", List.of());

        assertTrue(validator.validate(request).stream().anyMatch(error -> error.getPropertyPath().toString().equals("cover")));
    }
}
