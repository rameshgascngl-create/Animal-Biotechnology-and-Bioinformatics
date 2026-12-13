package com.gasczoology.animalbiotech

import com.gasczoology.animalbiotech.labs.GelLadder
import com.gasczoology.animalbiotech.labs.GelUnknown
import com.gasczoology.animalbiotech.labs.LabStation
import com.gasczoology.animalbiotech.labs.gelDistance
import com.gasczoology.animalbiotech.labs.parseLabCases
import java.io.File
import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class VirtualLabsTest {
    private val assets = File("src/main/assets")

    @Test fun everyStationTargetsAnExistingSyllabusTopic() {
        val units = JSONObject(File(assets, "syllabus.json").readText()).getJSONArray("units")
        val topicIds = buildSet {
            repeat(units.length()) { i ->
                val topics = units.getJSONObject(i).getJSONArray("topics")
                repeat(topics.length()) { j -> add(topics.getJSONObject(j).getString("id")) }
            }
        }
        assertEquals(4, LabStation.entries.map { it.topicId }.toSet().size)
        assertTrue(LabStation.entries.all { it.topicId in topicIds })
    }

    @Test fun allEightCasesProvideBilingualEvidenceAndFeedback() {
        val cases = parseLabCases(File(assets, "virtual_lab_cases.json").readText())
        assertEquals(listOf(3, 2, 3), cases.values.map { it.size })
        for (case in cases.values.flatten()) {
            assertEquals(3, case.options.size)
            for (text in listOf(case.name, case.observation, case.reason) + case.options) {
                assertTrue(text.en.isNotBlank())
                assertTrue(text.ta.any { it in '\u0B80'..'\u0BFF' })
            }
        }
        assertEquals(listOf(listOf(true, false, true), listOf(true, true, true), listOf(false, false, false)),
            cases.getValue(LabStation.PCR).map { it.lanes })
    }

    @Test fun gelCalibrationKeepsTheUnknownAlignedWithTheLadder() {
        assertEquals(listOf(1500, 500), GelUnknown)
        assertTrue(GelUnknown.all { it in GelLadder })
        for (smallPores in listOf(false, true)) {
            assertTrue(GelLadder.all { gelDistance(it, 0, smallPores) == 0f })
            val distances = GelLadder.map { gelDistance(it, 65, smallPores) }
            assertTrue(distances.zipWithNext().all { (larger, smaller) -> larger < smaller })
        }
        assertTrue(gelDistance(500, 65, true) < gelDistance(500, 65, false))
    }
}
