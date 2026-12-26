package com.examseating.finder.dto;

/**
 * Request payload for auto-generating exam seat allotments across a range of register numbers.
 */
public class GenerateRangeRequest {

    private String startRegNo;
    private String endRegNo;
    private String subjectCode;
    private String examDate;
    private String hallNumber;
    private String floor;
    private String seatPrefix;
    private Integer startSeatNumber;

    public String getStartRegNo() {
        return startRegNo;
    }

    public void setStartRegNo(String startRegNo) {
        this.startRegNo = startRegNo;
    }

    public String getEndRegNo() {
        return endRegNo;
    }

    public void setEndRegNo(String endRegNo) {
        this.endRegNo = endRegNo;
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

    public String getSeatPrefix() {
        return seatPrefix;
    }

    public void setSeatPrefix(String seatPrefix) {
        this.seatPrefix = seatPrefix;
    }

    public Integer getStartSeatNumber() {
        return startSeatNumber;
    }

    public void setStartSeatNumber(Integer startSeatNumber) {
        this.startSeatNumber = startSeatNumber;
    }
}
