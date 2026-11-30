package br.edu.uninassau.saber50.controller;

import br.edu.uninassau.saber50.dto.CsrfResponse;
import br.edu.uninassau.saber50.dto.LoginRequest;
import br.edu.uninassau.saber50.dto.RegisterRequest;
import br.edu.uninassau.saber50.dto.UserResponse;
import br.edu.uninassau.saber50.service.UserAccountService;
import br.edu.uninassau.saber50.service.UserMapper;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import java.util.Locale;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.session.SessionAuthenticationStrategy;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.security.web.csrf.HttpSessionCsrfTokenRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthenticationManager authenticationManager;
    private final SecurityContextRepository securityContextRepository;
    private final SessionAuthenticationStrategy sessionAuthenticationStrategy;
    private final HttpSessionCsrfTokenRepository csrfTokenRepository;
    private final UserAccountService accounts;

    public AuthController(AuthenticationManager authenticationManager, SecurityContextRepository securityContextRepository,
                          SessionAuthenticationStrategy sessionAuthenticationStrategy,
                          HttpSessionCsrfTokenRepository csrfTokenRepository, UserAccountService accounts) {
        this.authenticationManager = authenticationManager;
        this.securityContextRepository = securityContextRepository;
        this.sessionAuthenticationStrategy = sessionAuthenticationStrategy;
        this.csrfTokenRepository = csrfTokenRepository;
        this.accounts = accounts;
    }

    @GetMapping("/csrf")
    public CsrfResponse csrf(HttpServletRequest request, HttpServletResponse response) {
        CsrfToken token = (CsrfToken) request.getAttribute(CsrfToken.class.getName());
        if (token == null) {
            token = csrfTokenRepository.generateToken(request);
            csrfTokenRepository.saveToken(token, request, response);
        }
        return new CsrfResponse(token.getHeaderName(), token.getToken());
    }

    @PostMapping("/login")
    public UserResponse login(@Valid @RequestBody LoginRequest request, HttpServletRequest httpRequest,
                              HttpServletResponse httpResponse) {
        Authentication authentication = authenticate(request.email(), request.password(), httpRequest, httpResponse);
        return UserMapper.toResponse(accounts.requireByEmail(authentication.getName()));
    }

    @PostMapping("/register")
    public ResponseEntity<UserResponse> register(@Valid @RequestBody RegisterRequest request,
                                                  HttpServletRequest httpRequest, HttpServletResponse httpResponse) {
        accounts.register(request);
        Authentication authentication = authenticate(request.email(), request.password(), httpRequest, httpResponse);
        UserResponse response = UserMapper.toResponse(accounts.requireByEmail(authentication.getName()));
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/password-reset")
    public ResponseEntity<?> passwordReset() {
        // No provider is configured. Do not claim that an e-mail was sent or reveal whether an address exists.
        return ResponseEntity.status(HttpStatus.NOT_IMPLEMENTED)
                .body(new br.edu.uninassau.saber50.dto.ApiError("RECOVERY_NOT_CONFIGURED",
                        "A recuperação por e-mail ainda não está configurada neste ambiente.", null));
    }

    private Authentication authenticate(String email, String password, HttpServletRequest request, HttpServletResponse response) {
        Authentication authentication = authenticationManager.authenticate(
                UsernamePasswordAuthenticationToken.unauthenticated(email.trim().toLowerCase(Locale.ROOT), password));
        sessionAuthenticationStrategy.onAuthentication(authentication, request, response);
        csrfTokenRepository.saveToken(null, request, response);
        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(authentication);
        SecurityContextHolder.setContext(context);
        securityContextRepository.saveContext(context, request, response);
        response.setHeader("Cache-Control", "no-store");
        return authentication;
    }
}
