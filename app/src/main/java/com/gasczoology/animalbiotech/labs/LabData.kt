package com.gasczoology.animalbiotech.labs

import com.gasczoology.animalbiotech.content.Bi
import kotlin.math.ln
import kotlin.math.pow
import org.json.JSONArray
import org.json.JSONObject

internal enum class LabStation(val key: String, val topicId: String, val title: Bi, val summary: Bi) {
    GEL("gel", "t12", Bi("Gel Electrophoresis", "ஜெல் மின்னாற்பிரித்தல்"),
        Bi("Compare DNA migration and identify fragments.", "DNA துண்டுகள் நகரும் முறையை ஒப்பிட்டு, அவற்றின் அளவைக் கண்டறியுங்கள்.")),
    PCR("pcr", "t11", Bi("PCR Result Interpretation", "PCR முடிவுகளை விளக்குதல்"),
        Bi("Read bands and check the controls.", "பட்டைகளைப் பார்த்துக் கட்டுப்பாடுகளை மதிப்பிடுங்கள்.")),
    MODELS("models", "t13", Bi("Transgenic Animal Models", "மரபணு மாற்றப்பட்ட விலங்கு மாதிரிகள்"),
        Bi("Interpret reporter signals and phenotypes.", "அறிவிப்பான் சைகைகளையும் பண்புவெளிப்பாட்டையும் விளக்குங்கள்.")),
    APPLICATIONS("applications", "atlasIII", Bi("Applications of Transgenesis", "மரபணு மாற்றத்தின் பயன்பாடுகள்"),
        Bi("Evaluate evidence from three case studies.", "மூன்று நிகழ்வுகளில் கிடைக்கும் சான்றுகளை மதிப்பிடுங்கள்."));
}

internal data class ReporterReading(val tissue: Bi, val reporter: String, val control: String)

internal data class LabCase(
    val name: Bi,
    val observation: Bi,
    val lanes: List<Boolean>?,
    val reporter: List<ReporterReading>,
    val options: List<Bi>,
    val correct: Int,
    val reason: Bi,
)

internal fun parseLabCases(json: String): Map<LabStation, List<LabCase>> {
    val root = JSONObject(json)
    return LabStation.entries.filterNot { it == LabStation.GEL }.associateWith { station ->
        root.getJSONArray(station.key).read { i ->
            val item = getJSONObject(i)
            val options = item.getJSONArray("options").read { index -> getJSONArray(index).bilingual() }
            val correct = item.getInt("correct")
            require(correct in options.indices)
            val lanes = item.optJSONArray("lanes")?.read { index -> getBoolean(index) }
            require(lanes == null || lanes.size == PcrLaneLabels.size)
            LabCase(
                name = item.getJSONArray("name").bilingual(),
                observation = item.getJSONArray("observation").bilingual(),
                lanes = lanes,
                reporter = item.optJSONArray("table")?.read { index ->
                    val row = getJSONArray(index)
                    ReporterReading(row.bilingual(), row.getString(2), row.getString(3))
                }.orEmpty(),
                options = options,
                correct = correct,
                reason = item.getJSONArray("reason").bilingual(),
            )
        }.also { require(it.isNotEmpty()) }
    }
}

private fun <T> JSONArray.read(entry: JSONArray.(Int) -> T) = List(length()) { entry(it) }

private fun JSONArray.bilingual() = Bi(getString(0), getString(1))

internal val PcrLaneLabels = listOf(
    Bi("Positive control", "நேர்மறைக் கட்டுப்பாடு"),
    Bi("No-template control", "வார்ப்புரு இல்லாத கட்டுப்பாடு"),
    Bi("Unknown sample", "தெரியாத மாதிரி"),
)

internal val GelLadder = listOf(3000, 2000, 1500, 1000, 750, 500, 250)
internal val GelUnknown = listOf(1500, 500)

internal fun gelDistance(fragment: Int, progress: Int, smallPores: Boolean): Float {
    val fraction = ln(3000.0 / fragment) / ln(12.0)
    val distance = if (smallPores) 11 + 157 * fraction.pow(1.35) else 36 + 149 * fraction
    return (distance * progress / 100.0).toFloat()
}
