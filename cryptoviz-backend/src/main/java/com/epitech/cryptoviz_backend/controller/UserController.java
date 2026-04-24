package com.epitech.cryptoviz_backend.controller;

import com.epitech.cryptoviz_backend.document.bo.UserBo;
import com.epitech.cryptoviz_backend.document.dto.UpdateUserRequest;
import com.epitech.cryptoviz_backend.mapper.UserMapper;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PagedResourcesAssembler;
import org.springframework.hateoas.EntityModel;
import org.springframework.hateoas.PagedModel;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.annotation.Secured;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import com.epitech.cryptoviz_backend.service.UserService;

@RestController
@ControllerAdvice
@Slf4j
@RequiredArgsConstructor
@RequestMapping(value= "users", produces = MediaType.APPLICATION_JSON_VALUE)
@CrossOrigin
@Validated
public class UserController {

    private final UserService userService;
    private final UserMapper userMapper;

    @Secured("ROLE_ADMIN")
    @Operation(summary="Get paginated list of users",
                description = "Filter by createdAt. Default sort is createdAt desc.")
    @ApiResponse(responseCode = "200", description = "Successful operation")
    @GetMapping
    public PagedModel<EntityModel<UserBo>> paginate(
            Pageable pageable,
            PagedResourcesAssembler<UserBo> assembler)
    {
        Page<UserBo> page = userService.paginate(pageable);
        return assembler.toModel(page);
    }

    @GetMapping("/me")
    @Operation(summary = "Get current authenticated user")
    @ApiResponse(responseCode = "200", description = "Successful operation")
    public ResponseEntity<UserBo> getCurrentUser() {
        return ResponseEntity.ok(userService.getCurrentUser());
    }

    @Secured("ROLE_ADMIN")
    @Operation(summary = "Get user by its id")
    @ApiResponse(responseCode = "200", description = "Successful operation")
    @ApiResponse(responseCode = "404", description = "User not found")
    @ApiResponse(responseCode = "403", description = "Access denied")
    @GetMapping("/{userId}")
    public ResponseEntity<UserBo> getUserById(@PathVariable String userId) {
        return ResponseEntity.ok(userMapper.toBo(userService.findByIdOrThrow(userId)));
    }

    //@Secured("ROLE_ADMIN")
    @Operation(summary = "Update user by its id")
    @ApiResponse(responseCode = "200", description = "User updated succesfully")
    @ApiResponse(responseCode = "404", description = "User not found")
    @ApiResponse(responseCode = "403", description = "Access denied")
    @PutMapping("/{userId}")
    public ResponseEntity<UserBo> updateUserById(@PathVariable String userId, @RequestBody UpdateUserRequest updateUserRequest) {
        return ResponseEntity.ok(userMapper.toBo(userService.update(userId, updateUserRequest)));
    }

    @Secured("ROLE_ADMIN")
    @Operation(summary = "Delete user by its id",
                description = "Only admins can delete users.")
    @ApiResponse(responseCode = "200", description = "User deleted succesfully")
    @ApiResponse(responseCode = "404", description = "User not found")
    @ApiResponse(responseCode = "403", description = "Access denied")
    @DeleteMapping("/{userId}")
    public ResponseEntity<String> deleteUserById(@PathVariable String userId) {
        userService.deleteById(userId);
        return ResponseEntity.noContent().build();
    }

}
