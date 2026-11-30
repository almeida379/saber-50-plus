package br.edu.uninassau.saber50.repository;

import br.edu.uninassau.saber50.model.City;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CityRepository extends JpaRepository<City, UUID> {
    Optional<City> findByNormalizedName(String normalizedName);
}
