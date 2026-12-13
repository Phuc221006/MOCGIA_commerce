package com.mocgia.commerce.admin;

import com.mocgia.commerce.shared.api.ApiException;
import java.awt.image.BufferedImage;
import java.io.IOException;
import java.nio.file.*;
import java.util.Locale;
import java.util.UUID;
import javax.imageio.ImageIO;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.env.Environment;
import org.springframework.core.env.Profiles;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class AdminMediaStorage {
    private static final long MAX_BYTES = 10L * 1024 * 1024;
    private final Path root;
    public AdminMediaStorage(@Value("${admin.media-storage-path:}") String path, Environment environment) {
        boolean production=environment.acceptsProfiles(Profiles.of("prod"));
        if (production && (path.isBlank() || !Paths.get(path).isAbsolute()))
            throw new IllegalStateException("Production requires an absolute ADMIN_MEDIA_STORAGE_PATH");
        root=Paths.get(path.isBlank() ? System.getProperty("java.io.tmpdir") + "/mocgia-media" : path).toAbsolutePath().normalize();
        if (production && root.startsWith(Paths.get(System.getProperty("java.io.tmpdir")).toAbsolutePath().normalize()))
            throw new IllegalStateException("Production media storage cannot use the temporary directory");
        try { Files.createDirectories(root); } catch(IOException e) { throw new IllegalStateException("Cannot initialize media storage",e); }
    }

    public Stored save(MultipartFile file) {
        if (file==null || file.isEmpty() || file.getSize()>MAX_BYTES) throw invalid("MEDIA_SIZE_INVALID");
        try {
            byte[] head=file.getBytes(); String type=detect(head);
            String declared=String.valueOf(file.getContentType()).toLowerCase(Locale.ROOT);
            if (!declared.equals("image/"+type) || type.equals("svg") || type.equals("html")) throw invalid("MEDIA_TYPE_INVALID");
            Path tmp=Files.createTempFile(root,"upload-",".tmp");
            try { Files.write(tmp,head,StandardOpenOption.TRUNCATE_EXISTING); BufferedImage image=ImageIO.read(tmp.toFile()); if(image==null||image.getWidth()<1||image.getHeight()<1) throw invalid("MEDIA_CONTENT_INVALID"); String name=UUID.randomUUID()+"."+type; Path target=root.resolve(name).normalize(); if(!target.getParent().equals(root)) throw invalid("MEDIA_PATH_INVALID"); Files.move(tmp,target,StandardCopyOption.ATOMIC_MOVE); return new Stored(name,type,image.getWidth(),image.getHeight()); }
            finally { Files.deleteIfExists(tmp); }
        } catch (IOException e) { throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR,"MEDIA_STORAGE_ERROR","Media storage is unavailable."); }
    }
    private String detect(byte[] b) { if(b.length>=3&&(b[0]&255)==255&&(b[1]&255)==216&&(b[2]&255)==255)return "jpeg"; if(b.length>=8&&b[0]==(byte)137&&b[1]==80&&b[2]==78&&b[3]==71&&b[4]==13&&b[5]==10&&b[6]==26&&b[7]==10)return "png"; if(b.length>=12&&b[0]=='R'&&b[1]=='I'&&b[2]=='F'&&b[3]=='F'&&b[8]=='W'&&b[9]=='E'&&b[10]=='B'&&b[11]=='P')return "webp"; return "invalid"; }
    private ApiException invalid(String code){return new ApiException(HttpStatus.BAD_REQUEST,code,"Only valid JPG, PNG or WebP images up to 10 MB are accepted.");}
    public record Stored(String filename,String type,int width,int height) {}
    public Path path(String filename){Path p=root.resolve(filename).normalize(); if(!p.getParent().equals(root)||!p.getFileName().toString().matches("[0-9a-f-]+\\.(jpeg|png|webp)"))throw new ApiException(HttpStatus.NOT_FOUND,"MEDIA_NOT_FOUND","Media was not found."); return p;}
    public void deleteManagedAsset(String filename) {
        try { Files.deleteIfExists(path(filename)); }
        catch (IOException e) { throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR,"MEDIA_STORAGE_ERROR","Managed media cleanup failed."); }
    }
}
