package br.edu.uninassau.saber50.repository;

import br.edu.uninassau.saber50.model.Comment;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CommentRepository extends JpaRepository<Comment, UUID> {
    List<Comment> findTop100ByPublication_IdOrderByCreatedAtAsc(UUID publicationId);
    List<Comment> findTop100ByAuthor_IdOrderByCreatedAtDesc(UUID authorId);
    List<Comment> findTop100ByPublication_Author_IdAndAuthor_IdNotOrderByCreatedAtDesc(UUID publicationAuthorId, UUID commenterId);
    List<Comment> findTop20ByPublication_Author_IdAndAuthor_IdNotOrderByCreatedAtDesc(UUID publicationAuthorId, UUID commenterId);
    long countByPublication_Id(UUID publicationId);
    Optional<Comment> findByIdAndPublication_Id(UUID commentId, UUID publicationId);
}
