package br.edu.uninassau.saber50.service;

import br.edu.uninassau.saber50.exception.AppException;
import br.edu.uninassau.saber50.dto.RegisterRequest;
import br.edu.uninassau.saber50.dto.UpdateProfileRequest;
import br.edu.uninassau.saber50.model.AppUser;
import br.edu.uninassau.saber50.model.City;
import br.edu.uninassau.saber50.model.Skill;
import br.edu.uninassau.saber50.repository.AppUserRepository;
import br.edu.uninassau.saber50.repository.CityRepository;
import br.edu.uninassau.saber50.repository.SkillRepository;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserAccountService {
    private final AppUserRepository users;
    private final CityRepository cities;
    private final SkillRepository skills;
    private final PasswordEncoder passwordEncoder;

    public UserAccountService(AppUserRepository users, CityRepository cities, SkillRepository skills, PasswordEncoder passwordEncoder) {
        this.users = users;
        this.cities = cities;
        this.skills = skills;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public AppUser register(RegisterRequest request) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        if (users.existsByEmailIgnoreCase(email)) throw AppException.conflict("Não foi possível criar a conta com esses dados.");
        ensureBcryptLength(request.password());
        City city = findOrCreateCity(request.city());
        AppUser user = new AppUser(email, passwordEncoder.encode(request.password()), request.name().trim(), city,
                request.bio() == null ? "" : request.bio().trim());
        return users.save(user);
    }

    @Transactional(readOnly = true)
    public AppUser requireByEmail(String email) {
        return users.findByEmailIgnoreCase(email).orElseThrow(AppException::notFound);
    }

    @Transactional(readOnly = true)
    public AppUser requirePublicUser(UUID id) {
        return users.findWithPublicProfileById(id).orElseThrow(AppException::notFound);
    }

    @Transactional
    public AppUser update(AppUser user, UpdateProfileRequest request) {
        City city = findOrCreateCity(request.city());
        String avatar = blankToNull(request.avatar());
        user.updateProfile(request.name().trim(), city, request.bio() == null ? "" : request.bio().trim(), avatar);
        List<Skill> updatedSkills = request.skills() == null ? List.of() : request.skills().stream()
                .map(String::trim).filter(value -> !value.isBlank()).map(this::findOrCreateSkill).distinct().toList();
        user.replaceSkills(updatedSkills);
        return users.save(user);
    }

    private City findOrCreateCity(String name) {
        String cleaned = name.trim().replaceAll("\\s+", " ");
        String key = Normalization.key(cleaned);
        return cities.findByNormalizedName(key).orElseGet(() -> cities.save(new City(cleaned, key)));
    }

    private Skill findOrCreateSkill(String name) {
        String cleaned = name.trim().replaceAll("\\s+", " ");
        String key = Normalization.key(cleaned);
        return skills.findByNormalizedName(key).orElseGet(() -> skills.save(new Skill(cleaned, key)));
    }

    private void ensureBcryptLength(String password) {
        if (password.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw AppException.badRequest("Use uma senha de até 72 bytes.");
        }
    }

    private String blankToNull(String value) { return value == null || value.isBlank() ? null : value.trim(); }
}
