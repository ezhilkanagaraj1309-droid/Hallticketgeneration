package com.examseating.finder.controller;

import com.examseating.finder.dto.GenerateRangeRequest;
import com.examseating.finder.entity.ExamSeat;
import com.examseating.finder.service.ExamSeatService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

/**
 * REST controller exposing exam seat lookup and administration endpoints.
 */
@RestController
@RequestMapping("/api/seats")
@CrossOrigin(origins = "*")
public class ExamSeatController {

    private final ExamSeatService service;

    public ExamSeatController(ExamSeatService service) {
        this.service = service;
    }

    /**
     * Returns all exam seats matching the given register number.
     */
    @GetMapping("/{registerNumber}")
    public ResponseEntity<List<ExamSeat>> getSeatsByRegisterNumber(@PathVariable String registerNumber) {
        return ResponseEntity.ok(service.getSeatsByRegisterNumber(registerNumber));
    }

    /**
     * Lists all saved exam seat records for the admin dashboard.
     */
    @GetMapping
    public ResponseEntity<List<ExamSeat>> getAllSeats() {
        return ResponseEntity.ok(service.getAllSeats());
    }

    /**
     * Adds a single exam seat record manually.
     */
    @PostMapping
    public ResponseEntity<ExamSeat> addSeat(@RequestBody ExamSeat seat) {
        ExamSeat saved = service.addSeat(seat);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    /**
     * Uploads a CSV file of exam seats and saves all records in bulk.
     */
    @PostMapping("/upload")
    public ResponseEntity<Map<String, Object>> uploadCsv(@RequestParam("file") MultipartFile file) {
        int count = service.uploadCsv(file);
        return ResponseEntity.ok(Map.of(
            "uploadedCount", count,
            "message", "Successfully uploaded " + count + " exam seat record(s)."
        ));
    }

    /**
     * Auto-generates and saves exam seats for a range of register numbers.
     */
    @PostMapping("/generate-range")
    public ResponseEntity<List<ExamSeat>> generateSeatsInRange(@RequestBody GenerateRangeRequest request) {
        List<ExamSeat> generated = service.generateSeatsInRange(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(generated);
    }

    /**
     * Deletes an exam seat record by its ID.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteSeat(@PathVariable Long id) {
        service.deleteSeat(id);
        return ResponseEntity.ok(Map.of("message", "Exam seat deleted successfully."));
    }
}
