package com.examseating.finder.service;

import com.examseating.finder.dto.GenerateRangeRequest;
import com.examseating.finder.entity.ExamSeat;
import com.examseating.finder.repository.ExamSeatRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.math.BigInteger;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Business logic for managing and querying exam seat assignments.
 */
@Service
public class ExamSeatService {

    private static final int MAX_RANGE_BATCH_SIZE = 5000;
    private static final Pattern REG_NO_PATTERN = Pattern.compile("^(.*?)(\\d+)$");

    private final ExamSeatRepository repository;

    public ExamSeatService(ExamSeatRepository repository) {
        this.repository = repository;
    }

    /**
     * Retrieves all exam seat records for the given register number.
     */
    public List<ExamSeat> getSeatsByRegisterNumber(String registerNumber) {
        String normalized = requireNonBlank(registerNumber, "Register number");
        return repository.findByRegisterNumber(normalized);
    }

    /**
     * Returns all saved exam seat records ordered by ID.
     */
    public List<ExamSeat> getAllSeats() {
        return repository.findAll(Sort.by(Sort.Direction.ASC, "id"));
    }

    /**
     * Validates and saves a single exam seat record.
     */
    @Transactional
    public ExamSeat addSeat(ExamSeat seat) {
        if (seat == null) {
            throw new IllegalArgumentException("Seat payload is required.");
        }
        ExamSeat sanitized = buildValidatedSeat(
            seat.getRegisterNumber(),
            seat.getSubjectCode(),
            seat.getExamDate(),
            seat.getHallNumber(),
            seat.getFloor(),
            seat.getSeatNumber()
        );
        return repository.save(sanitized);
    }

    /**
     * Parses a CSV file (skipping the header row) and bulk-saves all seat records.
     */
    @Transactional
    public int uploadCsv(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Please select a non-empty CSV file to upload.");
        }

        List<ExamSeat> seats = new ArrayList<>();

        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8))) {

            // Skip header row
            String header = reader.readLine();
            if (header == null) {
                throw new IllegalArgumentException("CSV file is empty.");
            }

            String line;
            int lineNumber = 1;
            while ((line = reader.readLine()) != null) {
                lineNumber++;
                String trimmedLine = line.replace("\uFEFF", "").trim();
                if (trimmedLine.isEmpty()) {
                    continue;
                }

                String[] columns = trimmedLine.split(",", -1);
                if (columns.length < 6) {
                    throw new IllegalArgumentException(
                        "Invalid CSV format at line " + lineNumber + ": expected 6 columns."
                    );
                }

                seats.add(buildValidatedSeat(
                    cleanCsvCell(columns[0]),
                    cleanCsvCell(columns[1]),
                    cleanCsvCell(columns[2]),
                    cleanCsvCell(columns[3]),
                    cleanCsvCell(columns[4]),
                    cleanCsvCell(columns[5])
                ));
            }
        } catch (IOException ex) {
            throw new IllegalArgumentException("Failed to read CSV file: " + ex.getMessage(), ex);
        }

        if (seats.isEmpty()) {
            throw new IllegalArgumentException("CSV file contains no seat rows after the header.");
        }

        return repository.saveAll(seats).size();
    }

    /**
     * Generates and saves sequential exam seat assignments for a range of register numbers.
     */
    @Transactional
    public List<ExamSeat> generateSeatsInRange(GenerateRangeRequest request) {
        if (request == null) {
            throw new IllegalArgumentException("Range generation payload is required.");
        }

        String startReg = requireNonBlank(request.getStartRegNo(), "Start register number");
        String endReg = requireNonBlank(request.getEndRegNo(), "End register number");
        String subjectCode = requireNonBlank(request.getSubjectCode(), "Subject code");
        String examDate = requireNonBlank(request.getExamDate(), "Exam date");
        String hallNumber = requireNonBlank(request.getHallNumber(), "Hall number");
        String floor = requireNonBlank(request.getFloor(), "Floor");

        String seatPrefix = request.getSeatPrefix() != null ? request.getSeatPrefix().trim() : "";
        int startSeatNum = request.getStartSeatNumber() != null ? request.getStartSeatNumber() : 1;
        if (startSeatNum < 0) {
            throw new IllegalArgumentException("Starting seat number cannot be negative.");
        }

        RegNoParts startParts = parseRegNo(startReg, "Start register number");
        RegNoParts endParts = parseRegNo(endReg, "End register number");

        if (!startParts.prefix.equals(endParts.prefix)) {
            throw new IllegalArgumentException("Start and end register numbers must share the same prefix.");
        }
        if (startParts.number.compareTo(endParts.number) > 0) {
            throw new IllegalArgumentException("Start register number must be less than or equal to end register number.");
        }

        BigInteger countBig = endParts.number.subtract(startParts.number).add(BigInteger.ONE);
        if (countBig.compareTo(BigInteger.valueOf(MAX_RANGE_BATCH_SIZE)) > 0) {
            throw new IllegalArgumentException(
                "Range is too large (" + countBig + " rows). Maximum allowed per batch is " + MAX_RANGE_BATCH_SIZE + "."
            );
        }

        int count = countBig.intValueExact();
        int digitWidth = startParts.digitLength;
        boolean preserveLeadingZeros = startParts.hasLeadingZero || endParts.hasLeadingZero;

        List<ExamSeat> seats = new ArrayList<>(count);
        for (int i = 0; i < count; i++) {
            BigInteger currentNumber = startParts.number.add(BigInteger.valueOf(i));
            String formattedNumber = preserveLeadingZeros
                ? String.format("%0" + digitWidth + "d", currentNumber)
                : currentNumber.toString();

            String regNo = startParts.prefix + formattedNumber;
            String seatNo = seatPrefix + (startSeatNum + i);

            seats.add(new ExamSeat(regNo, subjectCode, examDate, hallNumber, floor, seatNo));
        }

        return repository.saveAll(seats);
    }

    /**
     * Deletes an exam seat record by ID.
     */
    @Transactional
    public void deleteSeat(Long id) {
        if (!repository.existsById(id)) {
            throw new NoSuchElementException("Exam seat record not found with ID: " + id);
        }
        repository.deleteById(id);
    }

    private ExamSeat buildValidatedSeat(String registerNumber, String subjectCode, String examDate,
                                        String hallNumber, String floor, String seatNumber) {
        return new ExamSeat(
            requireNonBlank(registerNumber, "Register number"),
            requireNonBlank(subjectCode, "Subject code"),
            requireNonBlank(examDate, "Exam date"),
            requireNonBlank(hallNumber, "Hall number"),
            requireNonBlank(floor, "Floor"),
            requireNonBlank(seatNumber, "Seat number")
        );
    }

    private String requireNonBlank(String value, String fieldName) {
        if (value == null || value.trim().isEmpty()) {
            throw new IllegalArgumentException(fieldName + " is required.");
        }
        return value.trim();
    }

    private String cleanCsvCell(String rawCell) {
        String trimmed = rawCell.trim();
        if (trimmed.length() >= 2 && trimmed.startsWith("\"") && trimmed.endsWith("\"")) {
            return trimmed.substring(1, trimmed.length() - 1).trim();
        }
        return trimmed;
    }

    private RegNoParts parseRegNo(String regNo, String label) {
        Matcher matcher = REG_NO_PATTERN.matcher(regNo);
        if (!matcher.matches()) {
            throw new IllegalArgumentException(label + " must end with digits (e.g., 721423205001).");
        }
        String prefix = matcher.group(1);
        String digits = matcher.group(2);
        return new RegNoParts(prefix, new BigInteger(digits), digits.length(), digits.startsWith("0"));
    }

    private record RegNoParts(String prefix, BigInteger number, int digitLength, boolean hasLeadingZero) {
    }
}
