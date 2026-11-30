
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>استوديو التصميم</title>
<style>
* { box-sizing:border-box }
body {
  margin:0;
  background:#10131a;
  color:white;
  font-family:Arial,sans-serif;
}
header {
  padding:18px;
  text-align:center;
  background:#202736;
}
main { padding:12px; max-width:800px; margin:auto }
canvas {
  width:100%;
  background:#ddd;
  border-radius:12px;
  display:block;
  margin:12px auto;
}
.tools {
  display:grid;
  grid-template-columns:repeat(2,1fr);
  gap:10px;
}
button, input, select {
  width:100%;
  padding:12px;
  border:0;
  border-radius:10px;
  font-size:15px;
  margin-top:7px;
}
button {
  background:#6c5ce7;
  color:white;
  font-weight:bold;
}
.save { background:#00b894 }
label { display:block; margin-top:10px }
.panel {
  background:#202736;
  padding:12px;
  border-radius:12px;
  margin:10px 0;
}
</style>
</head>
<body>

<header>
<h2>🎨 استوديو التصميم</h2>
<p>صمم صورتك بسهولة</p>
</header>

<main>
<div class="panel">
<label>اختيار صورة</label>
<input type="file" id="file" accept="image/*">

<label>النص</label>
<input id="text" placeholder="اكتب هنا">

<label>لون النص</label>
<input type="color" id="textColor" value="#ffffff">

<label>لون الخلفية</label>
<input type="color" id="bgColor" value="#252525">

<label>حجم النص</label>
<input type="range" id="fontSize" min="20" max="150" value="60">

<label>سطوع الصورة</label>
<input type="range" id="brightness" min="50" max="150" value="100">

<label>فلتر</label>
<select id="filter">
<option value="none">عادي</option>
<option value="grayscale(100%)">أبيض وأسود</option>
<option value="sepia(100%)">سيبيا</option>
<option value="contrast(150%)">تباين</option>
<option value="saturate(200%)">ألوان قوية</option>
</select>

<label>ملصق</label>
<select id="emoji">
<option value="">بدون</option>
<option value="❤️">❤️</option>
<option value="🔥">🔥</option>
<option value="⭐">⭐</option>
<option value="🌹">🌹</option>
<option value="😎">😎</option>
<option value="✨">✨</option>
<option value="👑">👑</option>
</select>
</div>

<div class="tools">
<button onclick="render()">تحديث التصميم</button>
<button onclick="clearDesign()">مسح</button>
<button class="save" onclick="download()">تحميل PNG</button>
<button onclick="resetFilters()">إلغاء الفلاتر</button>
</div>

<canvas id="canvas" width="1080" height="1080"></canvas>
</main>

<script>
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

let image = null;

document.getElementById("file").onchange = e => {
  const f = e.target.files[0];
  if(!f) return;
  const url = URL.createObjectURL(f);
  image = new Image();
  image.onload = () => {
    render();
    URL.revokeObjectURL(url);
  };
  image.src = url;
};

function render() {
  ctx.clearRect(0,0,1080,1080);

  ctx.fillStyle = document.getElementById("bgColor").value;
  ctx.fillRect(0,0,1080,1080);

  if(image) {
    const ratio = Math.max(
      1080/image.width,
      1080/image.height
    );
    const w = image.width * ratio;
    const h = image.height * ratio;
    const x = (1080-w)/2;
    const y = (1080-h)/2;

    ctx.save();
    ctx.filter =
      document.getElementById("filter").value +
      " brightness(" +
      document.getElementById("brightness").value +
      "%)";
    ctx.drawImage(image,x,y,w,h);
    ctx.restore();
  }

  const txt = document.getElementById("text").value;
  ctx.fillStyle = document.getElementById("textColor").value;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold " +
    document.getElementById("fontSize").value +
    "px Arial";

  ctx.shadowColor = "#000";
  ctx.shadowBlur = 5;
  ctx.fillText(txt,540,850,1000);
  ctx.shadowBlur = 0;

  const emoji = document.getElementById("emoji").value;
  if(emoji) {
    ctx.font = "150px Arial";
    ctx.fillText(emoji,540,250);
  }
}

function clearDesign() {
  image = null;
  document.getElementById("file").value = "";
  document.getElementById("text").value = "";
  document.getElementById("emoji").value = "";
  render();
}

function download() {
  render();
  const a = document.createElement("a");
  a.download = "design.png";
  a.href = canvas.toDataURL("image/png");
  a.click();
}

function resetFilters() {
  document.getElementById("filter").value = "none";
  document.getElementById("brightness").value = 100;
  render();
}

[
  "text","textColor","bgColor",
  "fontSize","brightness","filter","emoji"
].forEach(id => {
  document.getElementById(id).addEventListener("input",render);
});

render();
</script>
</body>
</html>
import React, {useState} from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

// ============================================================
// الفئات والوحدات (بسيطة جداً)
// ============================================================
type Unit = {
  id: string;
  name: string;
  factor: number; // معامل التحويل إلى الوحدة الأساسية
};

type Category = {
  id: string;
  name: string;
  baseUnitId: string;
  units: Unit[];
  isTemperature?: boolean;
};

const CATEGORIES: Category[] = [
  {
    id: 'length',
    name: 'الطول',
    baseUnitId: 'm',
    units: [
      {id: 'mm', name: 'مم', factor: 0.001},
      {id: 'cm', name: 'سم', factor: 0.01},
      {id: 'm', name: 'متر', factor: 1},
      {id: 'km', name: 'كم', factor: 1000},
    ],
  },
  {
    id: 'weight',
    name: 'الوزن',
    baseUnitId: 'kg',
    units: [
      {id: 'g', name: 'جرام', factor: 0.001},
      {id: 'kg', name: 'كجم', factor: 1},
      {id: 'ton', name: 'طن', factor: 1000},
      {id: 'lb', name: 'رطل', factor: 0.453592},
    ],
  },
  {
    id: 'temperature',
    name: 'الحرارة',
    baseUnitId: 'c',
    isTemperature: true,
    units: [
      {id: 'c', name: 'سيلزيوس', factor: 1},
      {id: 'f', name: 'فهرنهايت', factor: 1},
      {id: 'k', name: 'كلفن', factor: 1},
    ],
  },
];

// ============================================================
// التحويل (دالة واحدة بسيطة)
// ============================================================
function convert(value: number, fromId: string, toId: string, category: Category): number {
  // حالة الحرارة (منطق خاص)
  if (category.isTemperature) {
    let celsius = value;
    if (fromId === 'f') celsius = (value - 32) * 5 / 9;
    else if (fromId === 'k') celsius = value - 273.15;

    if (toId === 'c') return celsius;
    if (toId === 'f') return celsius * 9 / 5 + 32;
    return celsius + 273.15;
  }

  // الحالة العادية
  const fromUnit = category.units.find(u => u.id === fromId);
  const toUnit = category.units.find(u => u.id === toId);
  if (!fromUnit || !toUnit) return 0;

  const valueInBase = value * fromUnit.factor;
  return valueInBase / toUnit.factor;
}

// ============================================================
// تنسيق الرقم
// ============================================================
function fmt(n: number): string {
  if (!isFinite(n)) return '0';
  if (n === 0) return '0';
  if (Math.abs(n) < 0.0001) return n.toExponential(3);
  if (Math.abs(n) > 1000000) return n.toExponential(3);
  return (Math.round(n * 10000) / 10000).toString();
}

// ============================================================
// التطبيق
// ============================================================
export default function App() {
  const [categoryIndex, setCategoryIndex] = useState(0);
  const [fromId, setFromId] = useState('mm');
  const [toId, setToId] = useState('m');
  const [input, setInput] = useState('1');

  const category = CATEGORIES[categoryIndex];

  // حساب النتيجة مباشرة
  const numInput = parseFloat(input) || 0;
  const result = convert(numInput, fromId, toId, category);

  // تغيير الفئة
  const changeCategory = (idx: number) => {
    setCategoryIndex(idx);
    const newCat = CATEGORIES[idx];
    setFromId(newCat.units[0].id);
    setToId(newCat.units[1].id);
    setInput('1');
  };

  // تبديل
  const swap = () => {
    const tmp = fromId;
    setFromId(toId);
    setToId(tmp);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>عبدالله</Text>
      </View>

      {/* التبويبات */}
      <View style={styles.tabsRow}>
        {CATEGORIES.map((cat, idx) => (
          <TouchableOpacity
            key={cat.id}
            style={[styles.tab, idx === categoryIndex && styles.tabActive]}
            onPress={() => changeCategory(idx)}>
            <Text style={[styles.tabText, idx === categoryIndex && styles.tabTextActive]}>
              {cat.name}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent}>
        {/* حقل الإدخال */}
        <Text style={styles.label}>القيمة</Text>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          value={input}
          onChangeText={setInput}
          placeholder="1"
          placeholderTextColor="#5A6472"
        />

        {/* اختيار الوحدة من */}
        <Text style={styles.label}>من</Text>
        <View style={styles.chipsRow}>
          {category.units.map(unit => (
            <TouchableOpacity
              key={unit.id}
              style={[styles.chip, unit.id === fromId && styles.chipActive]}
              onPress={() => setFromId(unit.id)}>
              <Text style={[styles.chipText, unit.id === fromId && styles.chipTextActive]}>
                {unit.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* زر التبديل */}
        <TouchableOpacity style={styles.swapBtn} onPress={swap}>
          <Text style={styles.swapBtnText}>تبديل الوحدات</Text>
        </TouchableOpacity>

        {/* اختيار الوحدة إلى */}
        <Text style={styles.label}>إلى</Text>
        <View style={styles.chipsRow}>
          {category.units.map(unit => (
            <TouchableOpacity
              key={unit.id}
              style={[styles.chip, unit.id === toId && styles.chipActive]}
              onPress={() => setToId(unit.id)}>
              <Text style={[styles.chipText, unit.id === toId && styles.chipTextActive]}>
                {unit.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* النتيجة */}
        <View style={styles.resultBox}>
          <Text style={styles.resultLabel}>النتيجة</Text>
          <Text style={styles.resultValue}>{fmt(result)}</Text>
          <Text style={styles.formula}>
            {numInput} {category.units.find(u => u.id === fromId)?.name} = {fmt(result)} {category.units.find(u => u.id === toId)?.name}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ============================================================
// الأنماط
// ============================================================
const C = {
  bg: '#0A0E14',
  surface: '#141B24',
  surfaceAlt: '#1B242F',
  border: '#303E4D',
  text: '#F5F7FA',
  muted: '#9DABBB',
  primary: '#3791FF',
  primaryDark: '#2570CC',
  success: '#36C284',
};

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: C.bg},
  header: {padding: 20, paddingBottom: 12},
  title: {color: C.text, fontSize: 26, fontWeight: '800', textAlign: 'right'},
  tabsRow: {
    flexDirection: 'row',
    paddingHorizontal: 14,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 18,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    marginRight: 8,
  },
  tabActive: {backgroundColor: C.primary, borderColor: C.primary},
  tabText: {color: C.muted, fontSize: 13, fontWeight: '600'},
  tabTextActive: {color: '#FFFFFF'},
  body: {flex: 1},
  bodyContent: {padding: 16, paddingBottom: 40},
  label: {
    color: C.muted,
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 16,
    textAlign: 'right',
  },
  input: {
    color: C.text,
    fontSize: 28,
    fontWeight: '700',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: C.surface,
    textAlign: 'right',
    borderWidth: 1,
    borderColor: C.border,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
  },
  chipActive: {backgroundColor: C.primaryDark, borderColor: C.primary},
  chipText: {color: C.muted, fontSize: 13, fontWeight: '600'},
  chipTextActive: {color: '#FFFFFF'},
  swapBtn: {
    alignSelf: 'center',
    marginVertical: 16,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 22,
    backgroundColor: C.surfaceAlt,
    borderWidth: 1,
    borderColor: C.border,
  },
  swapBtnText: {color: C.primary, fontSize: 14, fontWeight: '700'},
  resultBox: {
    marginTop: 24,
    padding: 20,
    borderRadius: 18,
    backgroundColor: C.surfaceAlt,
    borderWidth: 1,
    borderColor: C.primary,
  },
  resultLabel: {
    color: C.muted,
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'right',
    marginBottom: 6,
  },
  resultValue: {
    color: C.success,
    fontSize: 36,
    fontWeight: '800',
    textAlign: 'right',
  },
  formula: {
    color: C.muted,
    fontSize: 12,
    textAlign: 'right',
    marginTop: 10,
  },
});