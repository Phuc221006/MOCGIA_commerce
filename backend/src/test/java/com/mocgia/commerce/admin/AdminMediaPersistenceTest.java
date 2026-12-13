package com.mocgia.commerce.admin;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Base64;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.mock.env.MockEnvironment;
import org.springframework.mock.web.MockMultipartFile;

class AdminMediaPersistenceTest {
    @TempDir Path directory;

    @Test void productionRequiresPersistentAbsolutePathAndSurvivesStorageRestart() throws Exception {
        MockEnvironment production = new MockEnvironment();
        production.setActiveProfiles("prod");
        assertThatThrownBy(() -> new AdminMediaStorage("", production)).isInstanceOf(IllegalStateException.class);
        byte[] png = Base64.getDecoder().decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/lXcAAAAASUVORK5CYII=");
        AdminMediaStorage first = new AdminMediaStorage(directory.toString(), new MockEnvironment());
        var saved = first.save(new MockMultipartFile("file", "image.png", "image/png", png));
        AdminMediaStorage restarted = new AdminMediaStorage(directory.toString(), new MockEnvironment());
        assertThat(Files.readAllBytes(restarted.path(saved.filename()))).isEqualTo(png);
    }
}
