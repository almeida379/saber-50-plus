package br.edu.uninassau.saber50.service;

import br.edu.uninassau.saber50.exception.AppException;
import br.edu.uninassau.saber50.dto.ActivityResponse;
import br.edu.uninassau.saber50.dto.CommentResponse;
import br.edu.uninassau.saber50.dto.LessonRequest;
import br.edu.uninassau.saber50.dto.LessonResponse;
import br.edu.uninassau.saber50.dto.PageResponse;
import br.edu.uninassau.saber50.dto.PublicationRequest;
import br.edu.uninassau.saber50.dto.PublicationResponse;
import br.edu.uninassau.saber50.model.AppUser;
import br.edu.uninassau.saber50.model.Category;
import br.edu.uninassau.saber50.model.City;
import br.edu.uninassau.saber50.model.Comment;
import br.edu.uninassau.saber50.model.CourseDetails;
import br.edu.uninassau.saber50.model.CourseLesson;
import br.edu.uninassau.saber50.model.Enrollment;
import br.edu.uninassau.saber50.model.LessonInput;
import br.edu.uninassau.saber50.model.Modality;
import br.edu.uninassau.saber50.model.ProjectDetails;
import br.edu.uninassau.saber50.model.ProjectInterest;
import br.edu.uninassau.saber50.model.Publication;
import br.edu.uninassau.saber50.model.PublicationLike;
import br.edu.uninassau.saber50.model.PublicationStatus;
import br.edu.uninassau.saber50.model.PublicationType;
import br.edu.uninassau.saber50.repository.AppUserRepository;
import br.edu.uninassau.saber50.repository.CategoryRepository;
import br.edu.uninassau.saber50.repository.CityRepository;
import br.edu.uninassau.saber50.repository.CommentRepository;
import br.edu.uninassau.saber50.repository.EnrollmentRepository;
import br.edu.uninassau.saber50.repository.ProjectInterestRepository;
import br.edu.uninassau.saber50.repository.PublicationLikeRepository;
import br.edu.uninassau.saber50.repository.PublicationRepository;
import br.edu.uninassau.saber50.service.Normalization;
import br.edu.uninassau.saber50.service.UserMapper;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PublicationService {
    private final PublicationRepository publications;
    private final CategoryRepository categories;
    private final CityRepository cities;
    private final AppUserRepository users;
    private final PublicationLikeRepository likes;
    private final EnrollmentRepository enrollments;
    private final ProjectInterestRepository interests;
    private final CommentRepository comments;

    public PublicationService(PublicationRepository publications, CategoryRepository categories, CityRepository cities,
                              AppUserRepository users, PublicationLikeRepository likes, EnrollmentRepository enrollments,
                              ProjectInterestRepository interests, CommentRepository comments) {
        this.publications = publications;
        this.categories = categories;
        this.cities = cities;
        this.users = users;
        this.likes = likes;
        this.enrollments = enrollments;
        this.interests = interests;
        this.comments = comments;
    }

    @Transactional(readOnly = true)
    public PageResponse<PublicationResponse> list(UUID userId, String search, String category, String city, String type, int page, int size) {
        if (search != null && search.length() > 120) throw AppException.badRequest("A busca pode ter até 120 caracteres.");
        if (category != null && category.length() > 100) throw AppException.badRequest("A categoria informada não é válida.");
        if (city != null && city.length() > 120) throw AppException.badRequest("O município informado não é válido.");
        int safePage = Math.max(0, page);
        int safeSize = Math.max(1, Math.min(size, 100));
        PublicationType selectedType = type == null || type.isBlank() ? null : parseType(type);
        String query = search == null ? "" : search.trim().toLowerCase(Locale.ROOT);
        Specification<Publication> spec = (root, criteria, builder) -> {
            var author = root.join("author", JoinType.INNER);
            var categoryJoin = root.join("category", JoinType.LEFT);
            var cityJoin = root.join("city", JoinType.LEFT);
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(builder.or(
                    builder.equal(root.get("status"), PublicationStatus.PUBLISHED),
                    builder.and(builder.equal(root.get("status"), PublicationStatus.DRAFT), builder.equal(author.get("id"), userId))));
            if (!query.isBlank()) {
                String pattern = "%" + escapeLike(query) + "%";
                predicates.add(builder.or(
                        builder.like(builder.lower(root.get("title")), pattern, '\\'),
                        builder.like(builder.lower(root.get("description")), pattern, '\\'),
                        builder.like(builder.lower(author.get("fullName")), pattern, '\\'),
                        builder.like(builder.lower(categoryJoin.get("name")), pattern, '\\'),
                        builder.like(builder.lower(cityJoin.get("name")), pattern, '\\')));
            }
            if (category != null && !category.isBlank()) predicates.add(builder.equal(categoryJoin.get("name"), category.trim()));
            if (city != null && !city.isBlank()) predicates.add(builder.equal(cityJoin.get("name"), city.trim()));
            if (selectedType != null) predicates.add(builder.equal(root.get("type"), selectedType));
            criteria.distinct(true);
            return builder.and(predicates.toArray(Predicate[]::new));
        };
        Page<Publication> result = publications.findAll(spec, PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.DESC, "createdAt")));
        return new PageResponse<>(result.getContent().stream().map(publication -> toResponse(publication, userId, false)).toList(),
                result.getNumber(), result.getSize(), result.getTotalElements(), result.getTotalPages());
    }

    @Transactional(readOnly = true)
    public PublicationResponse get(UUID publicationId, UUID userId) {
        return toResponse(requireVisible(publicationId, userId), userId, true);
    }

    @Transactional
    public PublicationResponse create(PublicationRequest request, AppUser author) {
        validateRequest(request);
        PublicationType type = parseType(request.type());
        PublicationStatus status = parseStatus(request.status());
        Category category = optionalCategory(request.category());
        City city = optionalCity(request.city());
        Publication publication = new Publication(author, category, city, type, status,
                request.title().trim(), clean(request.description()), clean(request.objectives()), clean(request.cover()));
        applyDetails(publication, request, type);
        return toResponse(publications.save(publication), author.getId(), false);
    }

    @Transactional
    public PublicationResponse update(UUID id, PublicationRequest request, AppUser author) {
        validateRequest(request);
        Publication publication = publications.findByIdAndAuthor_Id(id, author.getId()).orElseThrow(AppException::notFound);
        PublicationType type = parseType(request.type());
        if (publication.getType() != type) throw AppException.badRequest("O tipo de publicação não pode ser alterado após a criação.");
        publication.update(optionalCategory(request.category()), optionalCity(request.city()), parseStatus(request.status()),
                request.title().trim(), clean(request.description()), clean(request.objectives()), clean(request.cover()));
        applyDetails(publication, request, type);
        return toResponse(publication, author.getId(), false);
    }

    @Transactional
    public void delete(UUID id, AppUser author) {
        Publication publication = publications.findByIdAndAuthor_Id(id, author.getId()).orElseThrow(AppException::notFound);
        publications.delete(publication);
    }

    @Transactional
    public PublicationResponse toggleLike(UUID id, AppUser user) {
        Publication publication = requireVisible(id, user.getId());
        if (likes.existsByPublication_IdAndUser_Id(id, user.getId())) likes.deleteByPublication_IdAndUser_Id(id, user.getId());
        else likes.save(new PublicationLike(publication, user));
        return toResponse(publication, user.getId(), false);
    }

    @Transactional
    public CommentResponse addComment(UUID id, AppUser user, String text) {
        Publication publication = requireVisible(id, user.getId());
        Comment comment = comments.save(new Comment(publication, user, text.trim()));
        return toComment(comment);
    }

    @Transactional(readOnly = true)
    public List<CommentResponse> listComments(UUID id, UUID userId) {
        requireVisible(id, userId);
        return comments.findTop100ByPublication_IdOrderByCreatedAtAsc(id).stream().map(this::toComment).toList();
    }

    @Transactional
    public void deleteComment(UUID publicationId, UUID commentId, AppUser user) {
        requireVisible(publicationId, user.getId());
        Comment comment = comments.findByIdAndPublication_Id(commentId, publicationId).orElseThrow(AppException::notFound);
        if (!comment.getAuthor().getId().equals(user.getId())) throw AppException.forbidden();
        comments.delete(comment);
    }

    @Transactional
    public PublicationResponse setParticipation(UUID id, AppUser user, boolean course, boolean active) {
        Publication publication = requireVisible(id, user.getId());
        if (course && publication.getType() != PublicationType.COURSE) throw AppException.badRequest("Este conteúdo não é um curso.");
        if (!course && publication.getType() != PublicationType.PROJECT) throw AppException.badRequest("Este conteúdo não é um projeto.");
        if (course) {
            boolean exists = enrollments.existsByPublication_IdAndUser_Id(id, user.getId());
            if (active && !exists) enrollments.save(new Enrollment(publication, user));
            if (!active && exists) enrollments.deleteByPublication_IdAndUser_Id(id, user.getId());
        } else {
            boolean exists = interests.existsByPublication_IdAndUser_Id(id, user.getId());
            if (active && !exists) interests.save(new ProjectInterest(publication, user));
            if (!active && exists) interests.deleteByPublication_IdAndUser_Id(id, user.getId());
        }
        return toResponse(publication, user.getId(), false);
    }

    @Transactional(readOnly = true)
    public List<PublicationResponse> listForProfile(UUID profileId, UUID viewerId) {
        requireUser(profileId);
        Specification<Publication> spec = (root, criteria, builder) -> {
            Predicate owner = builder.equal(root.get("author").get("id"), profileId);
            Predicate visible = builder.equal(root.get("status"), PublicationStatus.PUBLISHED);
            if (profileId.equals(viewerId)) visible = builder.or(visible, builder.equal(root.get("status"), PublicationStatus.DRAFT));
            return builder.and(owner, visible);
        };
        return publications.findAll(spec, PageRequest.of(0, 100, Sort.by(Sort.Direction.DESC, "createdAt")))
                .getContent().stream().map(item -> toResponse(item, viewerId, false)).toList();
    }

    @Transactional(readOnly = true)
    public List<PublicationResponse> listParticipations(AppUser user) {
        List<Publication> joined = new ArrayList<>();
        enrollments.findTop100ByUser_IdOrderByCreatedAtDesc(user.getId()).forEach(item -> joined.add(item.getPublication()));
        interests.findTop100ByUser_IdOrderByCreatedAtDesc(user.getId()).forEach(item -> joined.add(item.getPublication()));
        return joined.stream().distinct().map(item -> toResponse(item, user.getId(), false)).toList();
    }

    @Transactional(readOnly = true)
    public List<ActivityResponse> listActivities(AppUser user) {
        UUID userId = user.getId();
        List<ActivityResponse> result = new ArrayList<>();
        enrollments.findTop100ByUser_IdOrderByCreatedAtDesc(userId).stream()
                .filter(item -> item.getPublication().getStatus() == PublicationStatus.PUBLISHED)
                .forEach(item -> result.add(activity("enroll", item.getCreatedAt(), item.getPublication(), userId, null, user)));
        interests.findTop100ByUser_IdOrderByCreatedAtDesc(userId).stream()
                .filter(item -> item.getPublication().getStatus() == PublicationStatus.PUBLISHED)
                .forEach(item -> result.add(activity("interest", item.getCreatedAt(), item.getPublication(), userId, null, user)));
        likes.findTop100ByUser_IdOrderByCreatedAtDesc(userId).stream()
                .filter(item -> item.getPublication().getStatus() == PublicationStatus.PUBLISHED)
                .forEach(item -> result.add(activity("like", item.getCreatedAt(), item.getPublication(), userId, null, user)));
        comments.findTop100ByAuthor_IdOrderByCreatedAtDesc(userId).stream()
                .filter(item -> item.getPublication().getStatus() == PublicationStatus.PUBLISHED)
                .forEach(item -> result.add(activity("comment", item.getCreatedAt(), item.getPublication(), userId, item, item.getAuthor())));
        comments.findTop100ByPublication_Author_IdAndAuthor_IdNotOrderByCreatedAtDesc(userId, userId).stream()
                .filter(item -> item.getPublication().getStatus() == PublicationStatus.PUBLISHED)
                .forEach(item -> result.add(activity("received", item.getCreatedAt(), item.getPublication(), userId, item, item.getAuthor())));
        return result.stream().sorted((left, right) -> right.date().compareTo(left.date())).limit(100).toList();
    }

    @Transactional(readOnly = true)
    public List<ActivityResponse> listReceivedInteractions(AppUser owner) {
        UUID ownerId = owner.getId();
        List<ActivityResponse> result = new ArrayList<>();
        enrollments.findTop20ByPublication_Author_IdOrderByCreatedAtDesc(ownerId).stream()
                .filter(item -> item.getPublication().getStatus() == PublicationStatus.PUBLISHED && !item.getUser().getId().equals(ownerId))
                .forEach(item -> result.add(activity("enroll", item.getCreatedAt(), item.getPublication(), ownerId, null, item.getUser())));
        interests.findTop20ByPublication_Author_IdOrderByCreatedAtDesc(ownerId).stream()
                .filter(item -> item.getPublication().getStatus() == PublicationStatus.PUBLISHED && !item.getUser().getId().equals(ownerId))
                .forEach(item -> result.add(activity("interest", item.getCreatedAt(), item.getPublication(), ownerId, null, item.getUser())));
        likes.findTop20ByPublication_Author_IdOrderByCreatedAtDesc(ownerId).stream()
                .filter(item -> item.getPublication().getStatus() == PublicationStatus.PUBLISHED && !item.getUser().getId().equals(ownerId))
                .forEach(item -> result.add(activity("like", item.getCreatedAt(), item.getPublication(), ownerId, null, item.getUser())));
        comments.findTop20ByPublication_Author_IdAndAuthor_IdNotOrderByCreatedAtDesc(ownerId, ownerId).stream()
                .filter(item -> item.getPublication().getStatus() == PublicationStatus.PUBLISHED)
                .forEach(item -> result.add(activity("comment", item.getCreatedAt(), item.getPublication(), ownerId, item, item.getAuthor())));
        return result.stream().sorted((left, right) -> right.date().compareTo(left.date())).limit(20).toList();
    }

    @Transactional(readOnly = true)
    public Publication requireVisible(UUID id, UUID viewerId) {
        Publication publication = publications.findById(id).orElseThrow(AppException::notFound);
        if (publication.getStatus() == PublicationStatus.DRAFT && !publication.getAuthor().getId().equals(viewerId)) throw AppException.notFound();
        return publication;
    }

    private void validateRequest(PublicationRequest request) {
        PublicationStatus status = parseStatus(request.status());
        PublicationType type = parseType(request.type());
        if (request.title().trim().length() < 4) throw AppException.badRequest("O título precisa ter pelo menos 4 caracteres.");
        if (status == PublicationStatus.DRAFT) return;
        if (request.description() == null || request.description().trim().length() < 20) throw AppException.badRequest("A descrição precisa ter pelo menos 20 caracteres para publicar.");
        if (request.objectives() == null || request.objectives().trim().length() < 8) throw AppException.badRequest("Informe objetivos com pelo menos 8 caracteres.");
        if (request.category() == null || request.category().isBlank()) throw AppException.badRequest("Escolha uma categoria.");
        if (request.city() == null || request.city().trim().length() < 2) throw AppException.badRequest("Informe o município.");
        if (type == PublicationType.COURSE) {
            parseModality(request.modality());
            if (request.lessons() == null || request.lessons().isEmpty() || request.lessons().stream().anyMatch(lesson -> lesson.title() == null || lesson.title().trim().isEmpty())) {
                throw AppException.badRequest("Inclua pelo menos uma aula com título.");
            }
        } else if (request.offer() == null || request.offer().trim().length() < 8) {
            throw AppException.badRequest("Explique o que o projeto oferece ou procura.");
        }
    }

    private void applyDetails(Publication publication, PublicationRequest request, PublicationType type) {
        if (type == PublicationType.COURSE) {
            CourseDetails details = publication.getCourseDetails();
            if (details == null) {
                details = new CourseDetails(request.modality() == null || request.modality().isBlank() ? Modality.ONLINE : parseModality(request.modality()));
                publication.setCourseDetails(details);
            }
            List<LessonInput> lessonInputs = request.lessons() == null ? List.of() : request.lessons().stream()
                    .filter(lesson -> lesson.title() != null && !lesson.title().isBlank())
                    .map(lesson -> new LessonInput(lesson.title().trim(), clean(lesson.description()), clean(lesson.link()))).toList();
            details.update(request.modality() == null || request.modality().isBlank() ? Modality.ONLINE : parseModality(request.modality()), lessonInputs);
        } else {
            ProjectDetails details = publication.getProjectDetails();
            String offer = clean(request.offer());
            if (details == null) publication.setProjectDetails(new ProjectDetails(offer));
            else details.updateOffer(offer);
        }
    }

    private PublicationResponse toResponse(Publication publication, UUID viewerId, boolean includeComments) {
        List<LessonResponse> lessonResponses = publication.getCourseDetails() == null ? List.of()
                : publication.getCourseDetails().getLessons().stream().sorted(java.util.Comparator.comparingInt(CourseLesson::getPosition))
                .map(lesson -> new LessonResponse(lesson.getId(), lesson.getTitle(), lesson.getDescription(), lesson.getMaterialUrl(), lesson.getPosition())).toList();
        List<CommentResponse> commentResponses = includeComments
                ? comments.findTop100ByPublication_IdOrderByCreatedAtAsc(publication.getId()).stream().map(this::toComment).toList()
                : List.of();
        boolean course = publication.getType() == PublicationType.COURSE;
        UUID id = publication.getId();
        String modality = publication.getCourseDetails() == null ? (course ? "Online" : "Presencial") : displayModality(publication.getCourseDetails().getModality());
        return new PublicationResponse(id, publication.getType().name().toLowerCase(Locale.ROOT),
                publication.getStatus().name().toLowerCase(Locale.ROOT), publication.getTitle(),
                value(publication.getDescription()), value(publication.getObjectives()),
                publication.getCategory() == null ? "" : publication.getCategory().getName(),
                publication.getCity() == null ? "" : publication.getCity().getName(), modality,
                value(publication.getCoverUrl()), publication.getProjectDetails() == null ? "" : value(publication.getProjectDetails().getOffer()),
                publication.getAuthor().getId(), UserMapper.toResponse(publication.getAuthor()),
                LocalDate.ofInstant(publication.getCreatedAt(), ZoneOffset.UTC), lessonResponses,
                likes.countByPublication_Id(id), likes.existsByPublication_IdAndUser_Id(id, viewerId),
                enrollments.countByPublication_Id(id), enrollments.existsByPublication_IdAndUser_Id(id, viewerId),
                interests.countByPublication_Id(id), interests.existsByPublication_IdAndUser_Id(id, viewerId),
                comments.countByPublication_Id(id), commentResponses);
    }

    private CommentResponse toComment(Comment comment) {
        return new CommentResponse(comment.getId(), comment.getAuthor().getId(), UserMapper.toResponse(comment.getAuthor()),
                comment.getBody(), LocalDate.ofInstant(comment.getCreatedAt(), ZoneOffset.UTC));
    }

    private ActivityResponse activity(String kind, java.time.Instant createdAt, Publication publication, UUID userId,
                                     Comment comment, AppUser actor) {
        return new ActivityResponse(kind, LocalDate.ofInstant(createdAt, ZoneOffset.UTC),
                toResponse(publication, userId, false), comment == null ? null : toComment(comment), UserMapper.toResponse(actor));
    }

    private Category optionalCategory(String name) {
        if (name == null || name.isBlank()) return null;
        return categories.findByNameIgnoreCase(name.trim()).orElseThrow(() -> AppException.badRequest("Escolha uma categoria disponível."));
    }
    private City optionalCity(String name) {
        if (name == null || name.isBlank()) return null;
        String cleaned = name.trim().replaceAll("\\s+", " ");
        String key = Normalization.key(cleaned);
        return cities.findByNormalizedName(key).orElseGet(() -> cities.save(new City(cleaned, key)));
    }
    private AppUser requireUser(UUID id) { return users.findById(id).orElseThrow(AppException::notFound); }
    private PublicationType parseType(String value) {
        try { return PublicationType.valueOf(value.trim().toUpperCase(Locale.ROOT)); }
        catch (RuntimeException exception) { throw AppException.badRequest("O tipo de conteúdo não é válido."); }
    }
    private PublicationStatus parseStatus(String value) {
        try { return PublicationStatus.valueOf(value.trim().toUpperCase(Locale.ROOT)); }
        catch (RuntimeException exception) { throw AppException.badRequest("O status do conteúdo não é válido."); }
    }
    private Modality parseModality(String value) {
        if (value == null) throw AppException.badRequest("Escolha a modalidade.");
        return switch (Normalization.key(value)) {
            case "online" -> Modality.ONLINE;
            case "presencial" -> Modality.IN_PERSON;
            case "hibrido" -> Modality.HYBRID;
            default -> throw AppException.badRequest("A modalidade informada não é válida.");
        };
    }
    private String displayModality(Modality modality) {
        return switch (modality) { case ONLINE -> "Online"; case IN_PERSON -> "Presencial"; case HYBRID -> "Híbrido"; };
    }
    private String escapeLike(String value) { return value.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_"); }
    private String clean(String value) { return value == null || value.isBlank() ? "" : value.trim(); }
    private String value(String value) { return value == null ? "" : value; }
}
