package com.qurancenter.quran_center;

import com.qurancenter.quran_center.entity.Halqa;
import com.qurancenter.quran_center.entity.Sheikh;
import com.qurancenter.quran_center.entity.User;
import com.qurancenter.quran_center.enums.Role;
import com.qurancenter.quran_center.exception.ResourceNotFoundException;
import com.qurancenter.quran_center.repository.HalqaRepository;
import com.qurancenter.quran_center.repository.SheikhRepository;
import com.qurancenter.quran_center.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

@SpringBootTest
class QuranCenterApplicationTests {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private SheikhRepository sheikhRepository;

    @Autowired
    private HalqaRepository halqaRepository;

	@Test
	void contextLoads() {
	}

    @Test
    void checkHalqaIsPresent(){
        Optional<Halqa> halqa = halqaRepository.findById(1L);

        assertTrue(halqa.isPresent());
    }

    @Test
    void checkHalqaSheikhIsPresent(){
        Optional<Halqa> halqa = halqaRepository.findById(1L);
        List<Sheikh>sheikhs= sheikhRepository.findAll().stream().filter(s->s.getId()==halqa.get().getSheikh().getId()).collect(Collectors.toList());

        assertEquals(true, sheikhs.size()>0);
}}
