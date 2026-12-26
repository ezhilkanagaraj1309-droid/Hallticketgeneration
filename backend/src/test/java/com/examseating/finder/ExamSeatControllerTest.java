package com.examseating.finder;

import com.examseating.finder.repository.ExamSeatRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;

import java.nio.charset.StandardCharsets;

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class ExamSeatControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ExamSeatRepository repository;

    @BeforeEach
    void cleanDb() {
        repository.deleteAll();
    }

    @Test
    void manualAddLookupAndDeleteFlow() throws Exception {
        String payload = """
            {
              "registerNumber": "721423205001",
              "subjectCode": "CS3401",
              "examDate": "2026-12-20",
              "hallNumber": "LH-201",
              "floor": "2nd Floor",
              "seatNumber": "A-12"
            }
            """;

        mockMvc.perform(post("/api/seats")
                .contentType(MediaType.APPLICATION_JSON)
                .content(payload))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.registerNumber", is("721423205001")))
            .andExpect(jsonPath("$.seatNumber", is("A-12")));

        mockMvc.perform(get("/api/seats/721423205001"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$", hasSize(1)))
            .andExpect(jsonPath("$[0].hallNumber", is("LH-201")));

        Long savedId = repository.findAll().get(0).getId();

        mockMvc.perform(get("/api/seats"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$", hasSize(1)));

        mockMvc.perform(delete("/api/seats/" + savedId))
            .andExpect(status().isOk());

        mockMvc.perform(get("/api/seats"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    void csvUploadSavesAllRowsAndSkipsHeader() throws Exception {
        String csv = """
            registerNumber,subjectCode,examDate,hallNumber,floor,seatNumber
            721423205001,CS3401,2026-12-20,LH-201,2nd Floor,A-01
            721423205002,CS3401,2026-12-20,LH-201,2nd Floor,A-02
            """;

        MockMultipartFile file = new MockMultipartFile(
            "file",
            "seats.csv",
            "text/csv",
            csv.getBytes(StandardCharsets.UTF_8)
        );

        mockMvc.perform(multipart("/api/seats/upload").file(file))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.uploadedCount", is(2)));

        mockMvc.perform(get("/api/seats/721423205002"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].seatNumber", is("A-02")));
    }

    @Test
    void generateRangeCreatesSequentialSeats() throws Exception {
        String payload = """
            {
              "startRegNo": "721423205001",
              "endRegNo": "721423205005",
              "subjectCode": "CS3402",
              "examDate": "2026-12-22",
              "hallNumber": "LH-305",
              "floor": "3rd Floor",
              "seatPrefix": "B-",
              "startSeatNumber": 10
            }
            """;

        mockMvc.perform(post("/api/seats/generate-range")
                .contentType(MediaType.APPLICATION_JSON)
                .content(payload))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$", hasSize(5)))
            .andExpect(jsonPath("$[0].registerNumber", is("721423205001")))
            .andExpect(jsonPath("$[0].seatNumber", is("B-10")))
            .andExpect(jsonPath("$[4].registerNumber", is("721423205005")))
            .andExpect(jsonPath("$[4].seatNumber", is("B-14")));
    }
}
