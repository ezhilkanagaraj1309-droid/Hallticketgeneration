package com.examseating.finder.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;

/**
 * JPA entity representing a student's assigned exam hall and seat.
 */
@Entity
@Table(
    name = "exam_seats",
    indexes = {
        @Index(name = "idx_register_number", columnList = "register_number")
    }
)
public class ExamSeat {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "register_number", nullable = false, length = 50)
    private String registerNumber;

    @Column(name = "subject_code", nullable = false, length = 50)
    private String subjectCode;

    @Column(name = "exam_date", nullable = false, length = 30)
    private String examDate;

    @Column(name = "hall_number", nullable = false, length = 50)
    private String hallNumber;

    @Column(name = "floor", nullable = false, length = 50)
    private String floor;

    @Column(name = "seat_number", nullable = false, length = 30)
    private String seatNumber;

    public ExamSeat() {
    }

    public ExamSeat(String registerNumber, String subjectCode, String examDate,
                    String hallNumber, String floor, String seatNumber) {
        this.registerNumber = registerNumber;
        this.subjectCode = subjectCode;
        this.examDate = examDate;
        this.hallNumber = hallNumber;
        this.floor = floor;
        this.seatNumber = seatNumber;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getRegisterNumber() {
        return registerNumber;
    }

    public void setRegisterNumber(String registerNumber) {
        this.registerNumber = registerNumber;
    }

    public String getSubjectCode() {
        return subjectCode;
    }

    public void setSubjectCode(String subjectCode) {
        this.subjectCode = subjectCode;
    }

    public String getExamDate() {
        return examDate;
    }

    public void setExamDate(String examDate) {
        this.examDate = examDate;
    }

    public String getHallNumber() {
        return hallNumber;
    }

    public void setHallNumber(String hallNumber) {
        this.hallNumber = hallNumber;
    }

    public String getFloor() {
        return floor;
    }

    public void setFloor(String floor) {
        this.floor = floor;
    }

    public String getSeatNumber() {
        return seatNumber;
    }

    public void setSeatNumber(String seatNumber) {
        this.seatNumber = seatNumber;
    }
}
