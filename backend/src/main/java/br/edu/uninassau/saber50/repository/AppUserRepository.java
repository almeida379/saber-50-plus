package br.edu.uninassau.saber50.repository;

import br.edu.uninassau.saber50.model.AppUser;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.EntityGraph;

public interface AppUserRepository extends JpaRepository<AppUser, UUID> {
    @EntityGraph(attributePaths = {"city", "userSkills.skill"})
    Optional<AppUser> findByEmailIgnoreCase(String email);
    @EntityGraph(attributePaths = {"city", "userSkills.skill"})
    Optional<AppUser> findWithPublicProfileById(UUID id);
    boolean existsByEmailIgnoreCase(String email);
}
