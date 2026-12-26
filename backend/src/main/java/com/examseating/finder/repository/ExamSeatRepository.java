package com.examseating.finder.repository;

import com.examseating.finder.entity.ExamSeat;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Data access repository for {@link ExamSeat} records.
 */
@Repository
public interface ExamSeatRepository extends JpaRepository<ExamSeat, Long> {

    /**
     * Finds all exam seat assignments matching a given student register number.
     */
    List<ExamSeat> findByRegisterNumber(String registerNumber);
}
