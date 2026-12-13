package com.gasczoology.animalbiotech.labs

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.RadioButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Slider
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.saveable.rememberSaveableStateHolder
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.drawIntoCanvas
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.gasczoology.animalbiotech.LangToggle
import com.gasczoology.animalbiotech.Navy
import com.gasczoology.animalbiotech.content.Bi
import com.gasczoology.animalbiotech.i18n.Lang
import com.gasczoology.animalbiotech.i18n.tr
import com.gasczoology.animalbiotech.ui.blocks.TamilFont
import java.util.Locale
import kotlin.math.roundToInt

private val GelBackground = Color(0xFF102A43)
private val GelTray = Color(0xFF1B415A)
private val GelWell = Color(0xFF537A8F)
private val LadderBand = Color(0xFF8CF2DB)
private val SampleBand = Color(0xFFFFDD95)

private fun Bi.inLanguage(lang: Lang) = tr(lang, en, ta)

@Composable
private fun LabText(
    text: String,
    lang: Lang,
    modifier: Modifier = Modifier,
    style: TextStyle = MaterialTheme.typography.bodyMedium,
    color: Color = Color.Unspecified,
    align: TextAlign? = null,
) {
    Text(text, modifier, style = style, fontFamily = if (lang == Lang.TA) TamilFont else null,
        color = color, textAlign = align)
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
internal fun VirtualLabsScreen(
    station: LabStation?,
    lang: Lang,
    onLang: (Lang) -> Unit,
    onSelect: (LabStation) -> Unit,
    onBack: () -> Unit,
) {
    Scaffold(
        topBar = {
            TopAppBar(
                title = { LabText(tr(lang, "Virtual laboratory", "மெய்நிகர் ஆய்வகம்"), lang,
                    style = MaterialTheme.typography.titleMedium, color = Color.White) },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.AutoMirrored.Filled.ArrowBack, tr(lang, "Back", "பின்செல்"), tint = Color.White)
                    }
                },
                actions = { LangToggle(lang, onLang) },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = Navy),
            )
        }
    ) { insets ->
        key(station) {
            Column(
                Modifier.fillMaxSize().padding(insets).verticalScroll(rememberScrollState()).padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(14.dp),
            ) {
                if (station == null) {
                    for (entry in LabStation.entries) {
                        Card(
                            Modifier.fillMaxWidth().clickable(role = Role.Button) { onSelect(entry) },
                            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                        ) {
                            Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(5.dp)) {
                                LabText(entry.title.inLanguage(lang), lang, style = MaterialTheme.typography.titleMedium)
                                LabText(entry.summary.inLanguage(lang), lang)
                            }
                        }
                    }
                } else {
                    LabText(station.title.inLanguage(lang), lang, style = MaterialTheme.typography.headlineSmall)
                    if (station == LabStation.GEL) GelStation(lang)
                    else {
                        val assets = LocalContext.current.assets
                        val cases = remember(assets) {
                            assets.open("virtual_lab_cases.json").bufferedReader().use { parseLabCases(it.readText()) }
                        }
                        CaseStation(cases.getValue(station), lang)
                    }
                }
            }
        }
    }
}

@Composable
private fun GelStation(lang: Lang) {
    var progress by rememberSaveable { mutableIntStateOf(65) }
    var smallPores by rememberSaveable { mutableStateOf(false) }
    var reversed by rememberSaveable { mutableStateOf(false) }
    var showPositions by rememberSaveable { mutableStateOf(false) }
    var attempt by rememberSaveable { mutableIntStateOf(0) }
    LabText(tr(lang,
        "Compare how linear DNA fragments move. Match the unknown bands to the ladder.",
        "நேர்கோட்டு DNA துண்டுகள் நகரும் முறையை ஒப்பிடுங்கள். தெரியாத மாதிரியின் பட்டைகளை அளவுக் குறியீட்டுடன் பொருத்துங்கள்."), lang)
    TogglePair(
        tr(lang, "Gel pore model", "ஜெல் நுண்துளை மாதிரி"),
        tr(lang, "Larger pores", "பெரிய நுண்துளைகள்"),
        tr(lang, "Smaller pores", "சிறிய நுண்துளைகள்"),
        smallPores, { smallPores = it }, lang,
    )
    TogglePair(
        tr(lang, "Positive electrode", "நேர்மின்முனை"),
        tr(lang, "Below the wells", "குழிகளுக்குக் கீழே"),
        tr(lang, "Above the wells", "குழிகளுக்கு மேலே"),
        reversed, { reversed = it }, lang,
    )
    Column {
        LabText(tr(lang, "Simulated progress · ${progress}%", "மாதிரி இயக்க முன்னேற்றம் · ${progress}%"), lang)
        val sliderLabel = tr(lang, "Simulated progress", "மாதிரி இயக்க முன்னேற்றம்")
        Slider(
            value = progress.toFloat(), onValueChange = { progress = it.roundToInt() }, valueRange = 0f..100f,
            modifier = Modifier.semantics { contentDescription = sliderLabel },
        )
    }
    val visible = !reversed || progress == 0
    GelFigure(
        listOf(tr(lang, "Ladder", "அளவுக் குறியீடு"), tr(lang, "Unknown", "தெரியாத மாதிரி")),
        if (visible) listOf(GelLadder, GelUnknown).map { lane ->
            lane.map { gelDistance(it, progress, smallPores) / 200f }
        } else listOf(emptyList(), emptyList()),
        lang,
        polarity = if (reversed) "+" to "−" else "−" to "+",
        ladderSizes = if (!reversed && progress >= 65) GelLadder else emptyList(),
    )
    LabText(when {
        progress == 0 -> tr(lang, "The fragments are still in the wells.", "DNA துண்டுகள் இன்னும் குழிகளில் உள்ளன.")
        reversed -> tr(lang, "DNA moves towards the positive electrode above the wells. Bands do not advance through this gel.",
            "DNA குழிகளுக்கு மேலே உள்ள நேர்மின்முனையை நோக்கி நகர்கிறது. பட்டைகள் ஜெல் வழியாக முன்னேறுவதில்லை.")
        else -> tr(lang, "Smaller fragments travel farther. Compare band heights on the teaching scale.",
            "சிறிய DNA துண்டுகள் அதிகத் தொலைவு நகர்கின்றன. கற்பித்தல் அளவுகோலில் பட்டைகளின் நிலைகளை ஒப்பிடுங்கள்.")
    }, lang)
    if (visible && progress > 0) {
        TextButton(onClick = { showPositions = !showPositions }) {
            LabText(if (showPositions) tr(lang, "Hide band positions", "பட்டைகளின் நிலைகளை மறை")
                else tr(lang, "Show band positions as text", "பட்டைகளின் நிலைகளை உரையாகக் காட்டு"), lang)
        }
        if (showPositions) {
            fun position(bp: Int) = String.format(Locale.ROOT, "%.1f", gelDistance(bp, progress, smallPores))
            LabText(tr(lang, "Relative distance from the wells", "குழிகளிலிருந்து சார்புத் தொலைவு"), lang)
            LabText(GelLadder.joinToString(" · ") { "$it bp → ${position(it)}" }, lang)
            LabText(tr(lang, "Unknown", "தெரியாத மாதிரி") + " · " + GelUnknown.joinToString(" · ") { position(it) }, lang)
        }
    }
    TextButton(onClick = { progress = 65; smallPores = false; reversed = false; showPositions = false; attempt++ }) {
        LabText(tr(lang, "Reset simulation", "உருவகத்தை மீட்டமை"), lang)
    }
    LabText(tr(lang, "Which fragments are in the unknown lane?", "தெரியாத மாதிரியின் தடத்தில் உள்ள DNA துண்டுகள் எவை?"),
        lang, style = MaterialTheme.typography.titleMedium)
    AnswerChoices(
        lang, attempt, listOf("3000 + 1000 bp", "1500 + 500 bp", "1000 + 250 bp"), 1,
        tr(lang, "The unknown bands align with the 1500 bp and 500 bp ladder bands.",
            "தெரியாத பட்டைகள் அளவுக் குறியீட்டிலுள்ள 1500 bp, 500 bp பட்டைகளுடன் ஒரே மட்டத்தில் உள்ளன."),
    )
}

@Composable
private fun TogglePair(heading: String, first: String, second: String, value: Boolean, onChange: (Boolean) -> Unit, lang: Lang) {
    Column {
        LabText(heading, lang)
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            FilterChip(!value, { onChange(false) }, { LabText(first, lang) }, modifier = Modifier.weight(1f))
            FilterChip(value, { onChange(true) }, { LabText(second, lang) }, modifier = Modifier.weight(1f))
        }
    }
}

@Composable
private fun CaseStation(cases: List<LabCase>, lang: Lang) {
    var index by rememberSaveable { mutableIntStateOf(0) }
    val item = cases[index]
    LabText(tr(lang, "Case ${index + 1} of ${cases.size}", "நிகழ்வு ${index + 1} / ${cases.size}"), lang)
    LabText(item.name.inLanguage(lang), lang, style = MaterialTheme.typography.titleLarge)
    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
        TextButton(onClick = { index-- }, enabled = index > 0) {
            LabText(tr(lang, "Previous case", "முந்தைய நிகழ்வு"), lang)
        }
        TextButton(onClick = { index++ }, enabled = index < cases.lastIndex) {
            LabText(tr(lang, "Next case", "அடுத்த நிகழ்வு"), lang)
        }
    }
    LabText(item.observation.inLanguage(lang), lang)
    item.lanes?.let { lanes ->
        GelFigure(listOf("L", "+", "NTC", "?"),
            listOf(listOf(.12f, .30f, .50f, .68f, .82f)) + lanes.map { if (it) listOf(.5f) else emptyList() }, lang)
        LabText(tr(lang, "L · Ladder", "L · அளவுக் குறியீடு"), lang)
        lanes.forEachIndexed { i, present ->
            val band = if (present) tr(lang, "band present", "பட்டை உள்ளது") else tr(lang, "band absent", "பட்டை இல்லை")
            LabText(listOf("+", "NTC", "?")[i] + " · " + PcrLaneLabels[i].inLanguage(lang) + " · " + band, lang)
        }
    }
    if (item.reporter.isNotEmpty()) {
        LabText(tr(lang, "Relative reporter signal", "அறிவிப்பான் சைகையின் சார்பு அளவு"), lang,
            style = MaterialTheme.typography.titleMedium)
        for (reading in item.reporter) {
            LabText(reading.tissue.inLanguage(lang) + " · " +
                tr(lang, "Reporter ${reading.reporter}, control ${reading.control}",
                    "அறிவிப்பான் ${reading.reporter}, ஒப்பீடு ${reading.control}"), lang)
        }
    }
    LabText(tr(lang, "What does the evidence support?", "சான்றுகள் எந்த முடிவை ஆதரிக்கின்றன?"),
        lang, style = MaterialTheme.typography.titleMedium)
    val answers = rememberSaveableStateHolder()
    answers.SaveableStateProvider(index) {
        AnswerChoices(lang, 0, item.options.map { it.inLanguage(lang) }, item.correct, item.reason.inLanguage(lang))
    }
}

@Composable
private fun AnswerChoices(lang: Lang, task: Int, options: List<String>, correct: Int, explanation: String) {
    var selected by rememberSaveable(task) { mutableIntStateOf(-1) }
    var checked by rememberSaveable(task) { mutableStateOf(false) }
    Column(Modifier.selectableGroup()) {
        options.forEachIndexed { i, option ->
            Row(
                Modifier.fillMaxWidth().selectable(selected == i, role = Role.RadioButton) { selected = i; checked = false }
                    .padding(vertical = 12.dp),
                verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                RadioButton(selected = selected == i, onClick = null)
                LabText(option, lang)
            }
        }
    }
    Button(onClick = { checked = true }, enabled = selected >= 0) {
        LabText(tr(lang, "Check answer", "விடையைச் சரிபார்"), lang)
    }
    if (checked) {
        val message = if (selected == correct) tr(lang, "Correct. ", "சரி. ") + explanation else
            tr(lang, "Try again. Compare your choice with the observations.",
                "மீண்டும் முயலுங்கள். உங்கள் தெரிவைக் கண்காணிப்புகளுடன் ஒப்பிடுங்கள்.")
        LabText(message, lang, Modifier.fillMaxWidth().background(Color(0xFFE0F4EF), RoundedCornerShape(8.dp))
            .padding(12.dp).semantics { liveRegion = LiveRegionMode.Polite })
    }
}

@Composable
private fun GelFigure(
    labels: List<String>,
    lanes: List<List<Float>>,
    lang: Lang,
    polarity: Pair<String, String>? = null,
    ladderSizes: List<Int> = emptyList(),
) {
    val rulerInk = remember {
        android.graphics.Paint(android.graphics.Paint.ANTI_ALIAS_FLAG).apply {
            color = android.graphics.Color.WHITE
            textAlign = android.graphics.Paint.Align.RIGHT
        }
    }
    Column(Modifier.fillMaxWidth().background(GelBackground, RoundedCornerShape(12.dp)).padding(8.dp)) {
        Row(Modifier.fillMaxWidth().padding(horizontal = 18.dp)) {
            for (label in labels) LabText(label, lang, Modifier.weight(1f), color = Color.White, align = TextAlign.Center)
        }
        Box(Modifier.fillMaxWidth()) {
            Canvas(Modifier.fillMaxWidth().height(180.dp).padding(horizontal = 18.dp)) {
                val laneWidth = size.width / lanes.size
                val round = CornerRadius(3.dp.toPx())
                drawRoundRect(GelTray, Offset(0f, 5.dp.toPx()), Size(size.width, size.height - 10.dp.toPx()), round)
                lanes.forEachIndexed { index, bands ->
                    val left = laneWidth * (index + .22f)
                    val bandSize = Size(laneWidth * .56f, 3.dp.toPx())
                    drawRoundRect(GelWell, Offset(left, 13.dp.toPx()), Size(bandSize.width, 7.dp.toPx()), round)
                    bands.forEach { distance ->
                        val top = 18.dp.toPx() + (size.height - 30.dp.toPx()) * distance
                        drawRoundRect(if (index == 0) LadderBand else SampleBand, Offset(left, top), bandSize, round)
                    }
                }
                if (ladderSizes.isNotEmpty()) {
                    rulerInk.textSize = 9.sp.toPx()
                    val x = laneWidth * .22f - 4.dp.toPx()
                    val minimumGap = 10.sp.toPx()
                    var lastBaseline = 0f
                    drawIntoCanvas { canvas ->
                        ladderSizes.zip(lanes.first()).forEach { (bp, distance) ->
                            val top = 18.dp.toPx() + (size.height - 30.dp.toPx()) * distance
                            val baseline = maxOf(top + 3.dp.toPx(), lastBaseline + minimumGap)
                            canvas.nativeCanvas.drawText(bp.toString(), x, baseline, rulerInk)
                            lastBaseline = baseline
                        }
                    }
                }
            }
            if (polarity != null) {
                LabText(polarity.first, lang, Modifier.align(Alignment.TopStart), color = Color.White)
                LabText(polarity.second, lang, Modifier.align(Alignment.BottomStart), color = Color.White)
            }
        }
    }
}
