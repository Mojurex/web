// Программ хангамж_12_{А,Б}.pdf ба хариултын түлхүүрээс хөрвүүлсэв.
import type { GradeContent, Unit } from "../types";
import { blank, mcq, open, software2Notes } from "./shared";

const units: Unit[] = [
  { name: "React үндэс", questions: "1–5", points: 9 },
  { name: "Рендерлэлт", questions: "6–7", points: 3 },
  { name: "Үйл явдал", questions: "8–9", points: 3 },
  { name: "State", questions: "10–15", points: 11 },
  { name: "React апп", questions: "16–17", points: 11 },
];

const jsx = (s: string) => "```jsx\n" + s + "\n```";
const jsxCode = { code: "jsx" } as const;
const blanks2 = "\n\n(1): {{a}}\n\n(2): {{b}}";
const two = (a: string, sa: string, b: string, sb: string) => `**${a}**\n\n${jsx(sa)}\n\n**${b}**\n\n${jsx(sb)}`;

const grade12: GradeContent = {
  grade: 12,
  subject: "software",
  term: 2,
  roman: "XII",
  topic: "React: компонент, props, рендерлэлт, үйл явдал, state",
  sectionAMinutes: 40,
  sectionBMinutes: 0,
  sectionAPoints: 37,
  notes: [...software2Notes, "Ижил үр дүн өгөх өөр бичиглэлийг (function / arrow function, props / задлах) зөв гэж үзнэ."],
  variants: {
    A: {
      units,
      sectionB: [],
      sectionA: [
        mcq(1, "JSX гэж юу вэ?", ["Тусдаа програмчлалын хэл", "JavaScript дотор HTML-тэй төстэй бичиглэлээр UI бичих арга", "CSS-ийн өргөтгөл", "Өгөгдлийн сан"], "Б"),
        open(
          2,
          `\`title\`, \`text\` props-ийг карт хэлбэрээр харуулах \`Card\` компонентын хоосон 2 зайг нөхнө үү.\n\n${jsx('function Card((1)) {\n  return (\n    <div className="card">\n      <h2>{(2)}</h2>\n      <p>{text}</p>\n    </div>\n  );\n}')}${blanks2}`,
          [blank("(1) { title, text }", "a", ["{ title, text }", "{ text, title }"]), blank("(2) title", "b", ["title"])],
          "(1) { title, text }; (2) title",
          "none",
        ),
        mcq(3, "JSX-д элементэд CSS класс оноох attribute аль нь вэ?", ["class", "className", "cssClass", "styleClass"], "Б"),
        open(
          4,
          `Доорх компонент дэлгэцэд юу харуулах вэ? Хариултаа тайлбарлана уу.\n\n${jsx('function Greeting(props) {\n  return <p>{props.name} {props.age + 1} настай болно</p>;\n}\n\n<Greeting name="Сараа" age={17} />')}`,
          ["Сараа (props.name)", "18 (age тоо тул нэмэгдэнэ)"],
          "«Сараа 18 настай болно». name нь \"Сараа\", age нь тоо 17 тул 17 + 1 = 18.",
        ),
        open(
          5,
          `Доорх код «Objects are not valid as a React child» алдаа өгч байна.\n\n${jsx('function Card(title) {\n  return <h2>{title}</h2>;\n}\n\n<Card title="Мэдээ" />')}\n\n(а) Алдааны шалтгаан юу вэ?\n\n(б) Хэрхэн засах вэ?\n\n(в) Props ямар чиглэлд дамждаг вэ?`,
          ["(а) props нь объект гэж тайлбарласан", "(б) { title } эсвэл props.title", "(в) Эцгээс хүүхэд рүү"],
          "(а) Компонент props-ийг нэг объект болгож авдаг; title гэдэг нь { title: \"Мэдээ\" } объект тул шууд харуулах боломжгүй. (б) function Card({ title }) эсвэл props.title. (в) Эцэг (parent) компонентоос хүүхэд (child) рүү, нэг чиглэлд.",
        ),
        mcq(6, `\`isLoggedIn = false\` үед доорх код юуг харуулах вэ?\n\n${jsx("{isLoggedIn ? <p>Тавтай морил</p> : <button>Нэвтрэх</button>}")}`, ["«Тавтай морил» текст", "«Нэвтрэх» товч", "Хоёуланг нь", "Юу ч харуулахгүй"], "Б"),
        open(
          7,
          `\`fruits = ["Алим", "Банана", "Жүрж"]\` массивыг жагсаалт болгон харуулах кодын хоосон 2 зайг нөхнө үү.\n\n${jsx("<ul>\n  {fruits.(1)((f) => (\n    <li (2)={f}>{f}</li>\n  ))}\n</ul>")}${blanks2}`,
          [blank("(1) map", "a", ["map"]), blank("(2) key", "b", ["key"])],
          "(1) map; (2) key",
          "none",
        ),
        mcq(8, "React-д товч дарах үйл явдлыг зөв бичсэн нь аль вэ?", ['<button onclick="handleClick()">', "<button onClick={handleClick}>", "<button click={handleClick}>", '<button onClick="handleClick">'], "Б"),
        open(
          9,
          `Input-д бичсэн текст доорх \`<p>\`-д шууд харагдах ёстой. Хоосон зайг нөхнө үү.\n\n${jsx('const [text, setText] = useState("");\n\n<input value={text} onChange={(e) => ______} />\n<p>{text}</p>')}\n\nХоосон зай: {{a}}`,
          [
            { label: "setText(...) дуудсан", points: 1 },
            { label: "e.target.value", points: 1, blank: "a", accept: ["setText(e.target.value)", "~e.target.value"] },
          ],
          "setText(e.target.value)",
          "none",
        ),
        mcq(10, "`useState` ямар утга буцаадаг вэ?", ["Зөвхөн одоогийн утга", "Одоогийн утга ба түүнийг өөрчлөх функц (хоёр элементтэй массив)", "Компонентын объект", "Promise"], "Б"),
        open(
          11,
          `Товчийг 2 удаа дарсны дараа товч дээр ямар тоо харагдах вэ? Дэлгэц яагаад шинэчлэгддэгийг тайлбарлана уу.\n\n${jsx("const [n, setN] = useState(5);\n\n<button onClick={() => setN(n * 2)}>{n}</button>")}`,
          ["20", "setN state өөрчилж дахин рендерлэдэг"],
          "20 (5 → 10 → 20). setN state-ийг өөрчилснөөр React компонентыг дахин рендерлэнэ.",
        ),
        mcq(12, `\`add3()\` нэг удаа ажилласны дараа \`c\` хэд болох вэ?\n\n${jsx("const [c, setC] = useState(0);\nfunction add3() {\n  setC(c + 1);\n  setC(c + 1);\n  setC(c + 1);\n}")}`, ["0", "1", "3", "Алдаа өгнө"], "Б"),
        open(
          13,
          `\`user = { name: "Бат", age: 16 }\` state-ийн \`age\`-ийг 1-ээр нэмэх (\`name\` хэвээр) кодын хоосон 2 зайг нөхнө үү.\n\n${jsx("setUser({ (1), age: (2) });")}${blanks2}`,
          [blank("(1) ...user", "a", ["...user"]), blank("(2) user.age + 1", "b", ["user.age + 1", "1 + user.age"])],
          "(1) ...user; (2) user.age + 1",
          "none",
        ),
        open(
          14,
          `\`items\` массив state-д (а) шинэ элемент нэмэх, (б) \`target\` элементийг хасах кодын хоосон зайг нөхнө үү. \`push\`, \`splice\` ашиглахгүй.\n\n${jsx("// (а) нэмэх\nsetItems([(1), newItem]);\n// (б) хасах\nsetItems(items.(2)((it) => it !== target));")}${blanks2}`,
          [blank("(1) ...items", "a", ["...items"]), blank("(2) filter", "b", ["filter"])],
          "(1) ...items; (2) filter",
          "none",
        ),
        open(
          15,
          `Ажлыг дууссан гэж тэмдэглэх товч дарахад дэлгэц шинэчлэгдэхгүй байна.\n\n${jsx('const [todos, setTodos] = useState([\n  { id: 1, text: "Ном унших", done: false },\n]);\n\nfunction toggle(id) {\n  const t = todos.find((x) => x.id === id);\n  t.done = !t.done;\n  setTodos(todos);\n}')}\n\n(а) Яагаад?\n\n(б) Кодын аль хэсэг React-ийн зарчмыг зөрчсөн бэ?\n\n(в) \`toggle\`-ийг зөв бичнэ үү.`,
          ["(а) ижил reference тул дахин рендерлэхгүй", "(б) state-ийг шууд өөрчилсөн (mutation)", "(в) map + { ...x, done: !x.done }"],
          "(а) setTodos(todos) ижил массив (ижил reference) өгдөг тул React өөрчлөлт байхгүй гэж үзээд дахин рендерлэхгүй. (б) t.done = !t.done state-ийг шууд өөрчилсөн. (в) setTodos(todos.map((x) => x.id === id ? { ...x, done: !x.done } : x));",
        ),
        open(
          16,
          `Color picker апп: өнгөний товч дарахад хайрцагны өнгө солигдоно. Бат, Сараа хоёр доорх байдлаар бичжээ. Аль арга нь React-ийн зарчимд илүү нийцэх вэ? Хоёр шалтгаанаар үндэслэнэ үү.\n\n${two("Бат", 'const [color, setColor] = useState("red");\n\n<button onClick={() => setColor("blue")}>\n  Цэнхэр\n</button>\n<div style={{ background: color }} />', "Сараа", 'function paint() {\n  document.getElementById("box")\n    .style.background = "blue";\n}\n\n<button onClick={paint}>Цэнхэр</button>\n<div id="box" />')}`,
          ["Батын аргыг сонгосон", "State → UI автомат рендерлэлт гэсэн шалтгаан", "DOM-ийг шууд өөрчлөхийн сул тал"],
          "Батын арга. (1) Өнгө state-д хадгалагдаж, UI state-ээс автоматаар рендерлэгдэнэ — нэг эх сурвалж. (2) Сараа DOM-ийг шууд өөрчилдөг тул React дахин рендерлэхэд өөрчлөлт дарагдаж болно, өнгийг өөр хэсэгт (жишээ нь кодыг харуулах) ашиглах боломжгүй.",
        ),
        open(
          17,
          "To-do list апп бүтээх `TodoApp` компонент бичнэ үү.\n\n- Input талбар ба «Нэмэх» товчоор шинэ ажил нэмнэ; хоосон текст нэмэхгүй, нэмсний дараа input цэвэрлэгдэнэ.\n- Ажлуудыг жагсаалтаар харуулна.\n- Ажил бүрийн хажууд «Устгах» товч байна.",
          [
            "Жагсаалтын state (useState([]))",
            "Input-ийн state, controlled input (value + onChange)",
            "Нэмэх: шинэ массив ([...todos, шинэ])",
            "Хоосон текстийг шалгасан",
            "Нэмсний дараа input цэвэрлэсэн",
            "map ашиглан key-тэй рендерлэсэн",
            "Устгах: filter ашигласан",
            "JSX бүтэц зөв (нэг эцэг элемент, onClick функц)",
          ],
          'function TodoApp() {\n  const [todos, setTodos] = useState([]);\n  const [text, setText] = useState("");\n  function add() {\n    if (text.trim() === "") return;\n    setTodos([...todos, { id: Date.now(), text }]);\n    setText("");\n  }\n  function remove(id) {\n    setTodos(todos.filter((t) => t.id !== id));\n  }\n  return (\n    <div>\n      <input value={text} onChange={(e) => setText(e.target.value)} />\n      <button onClick={add}>Нэмэх</button>\n      <ul>\n        {todos.map((t) => (\n          <li key={t.id}>\n            {t.text} <button onClick={() => remove(t.id)}>Устгах</button>\n          </li>\n        ))}\n      </ul>\n    </div>\n  );\n}',
          jsxCode,
        ),
      ],
    },
    B: {
      units,
      sectionB: [],
      sectionA: [
        mcq(1, "React компонентын нэр ямар үсгээр эхлэх ёстой вэ?", ["Жижиг үсгээр", "Том үсгээр", "Доогуур зураасаар (_)", "Тоогоор"], "Б"),
        open(
          2,
          `\`img\`, \`name\` props-ийг карт хэлбэрээр харуулах \`Card\` компонентын хоосон 2 зайг нөхнө үү.\n\n${jsx('function Card({ img, name }) {\n  return (\n    <div className="card">\n      <img (1)={img} />\n      <h3>(2)</h3>\n    </div>\n  );\n}')}${blanks2}`,
          [blank("(1) src", "a", ["src"]), blank("(2) {name}", "b", ["{name}", "{ name }"])],
          "(1) src; (2) {name}",
          "none",
        ),
        mcq(3, "JSX-д inline style-ийг зөв бичсэн нь аль вэ?", ['style="color: red"', 'style={{ color: "red" }}', "style={color: red}", 'css={{ color: "red" }}'], "Б"),
        open(
          4,
          `Доорх компонент дэлгэцэд юу харуулах вэ? Хариултаа тайлбарлана уу.\n\n${jsx("function Price({ amount, discount }) {\n  return <p>Үнэ: {amount * (1 - discount)}₮</p>;\n}\n\n<Price amount={5000} discount={0.1} />")}`,
          ["Props-ийн утгыг зөв уншсан (5000, 0.1)", "Үнэ: 4500₮"],
          "«Үнэ: 4500₮». amount = 5000, discount = 0.1 тул 5000 × 0.9 = 4500.",
        ),
        open(
          5,
          `Доорх товчийг дарахад тоо өөрчлөгдөхгүй байна.\n\n${jsx("function Counter({ count }) {\n  return <button onClick={() => count++}>{count}</button>;\n}\n\n<Counter count={0} />")}\n\n(а) Яагаад?\n\n(б) Дэлгэц шинэчлэгдэхэд юу хэрэгтэй вэ?\n\n(в) Хэрхэн засах вэ?`,
          ["(а) Props уншигдах, өөрчлөхөд React мэдэхгүй", "(б) State + setter дахин рендерлэдэг", "(в) useState ашиглан зассан"],
          "(а) Props зөвхөн уншигдана; count++ нь локал хувьсагчийг өөрчлөх ч React-д мэдэгдэхгүй. (б) State өөрчлөгдөх (setter дуудах) хэрэгтэй, тэгвэл дахин рендерлэнэ. (в) const [count, setCount] = useState(0) болгож onClick={() => setCount(count + 1)} (эсвэл эцгээс setter дамжуулна).",
        ),
        mcq(6, `\`count = 3\` үед доорх код юуг харуулах вэ?\n\n${jsx("{count > 0 && <span>{count} шинэ мессеж</span>}")}`, ["«3 шинэ мессеж»", "«true»", "«0»", "Юу ч харуулахгүй"], "А"),
        open(
          7,
          `\`users = [{ id: 1, name: "Бат" }, { id: 2, name: "Сараа" }]\` массивыг жагсаалт болгон харуулах кодын хоосон 2 зайг нөхнө үү.\n\n${jsx("<ul>\n  {users.map((u) => (\n    <li key={(1)}>{(2)}</li>\n  ))}\n</ul>")}${blanks2}`,
          [blank("(1) u.id", "a", ["u.id"]), blank("(2) u.name", "b", ["u.name"])],
          "(1) u.id; (2) u.name",
          "none",
        ),
        mcq(8, "React-д input талбарын утга өөрчлөгдөх бүрт ажилладаг үйл явдал аль нь вэ?", ["onClick", "onChange", "onSubmit", "onLoad"], "Б"),
        open(
          9,
          `Checkbox чагтлахад \`agree\` state өөрчлөгдөж, чагтлаагүй үед товч идэвхгүй байх ёстой. Хоосон 2 зайг нөхнө үү.\n\n${jsx('const [agree, setAgree] = useState(false);\n\n<input type="checkbox" checked={agree}\n  onChange={(e) => setAgree((1))} />\n<button disabled={(2)}>Илгээх</button>')}${blanks2}`,
          [blank("(1) e.target.checked", "a", ["e.target.checked", "!agree"]), blank("(2) !agree", "b", ["!agree", "agree === false", "agree == false"])],
          "(1) e.target.checked; (2) !agree",
          "none",
        ),
        mcq(10, "`useState`-ийг хаанаас import хийх вэ?", ['import { useState } from "react";', 'import useState from "react-dom";', 'import { useState } from "state";', "import React.useState;"], "А"),
        open(
          11,
          `Товчийг 3 удаа дарсны дараа товч дээр ямар тоо харагдах вэ? Дэлгэц яагаад шинэчлэгддэгийг тайлбарлана уу.\n\n${jsx("const [n, setN] = useState(10);\n\n<button onClick={() => setN(n - 3)}>{n}</button>")}`,
          ["1", "setN state өөрчилж дахин рендерлэдэг"],
          "1 (10 → 7 → 4 → 1). setN state-ийг өөрчилснөөр React компонентыг дахин рендерлэнэ.",
        ),
        mcq(12, `\`add3()\` нэг удаа ажилласны дараа \`c\` хэд болох вэ?\n\n${jsx("const [c, setC] = useState(0);\nfunction add3() {\n  setC((prev) => prev + 1);\n  setC((prev) => prev + 1);\n  setC((prev) => prev + 1);\n}")}`, ["0", "1", "3", "Алдаа өгнө"], "В"),
        open(
          13,
          `\`form = { email: "", city: "УБ" }\` state-ийн \`email\`-ийг \`newEmail\` болгох (\`city\` хэвээр) кодын хоосон 2 зайг нөхнө үү.\n\n${jsx("setForm({ (1), (2): newEmail });")}${blanks2}`,
          [blank("(1) ...form", "a", ["...form"]), blank("(2) email", "b", ["email"])],
          "(1) ...form; (2) email",
          "none",
        ),
        open(
          14,
          `\`nums\` массив state-ийн бүх утгыг 2 дахин ихэсгэх кодын хоосон 2 зайг нөхнө үү. Анхны массивыг шууд өөрчлөхгүй.\n\n${jsx("setNums(nums.(1)((x) => (2)));")}${blanks2}`,
          [blank("(1) map", "a", ["map"]), blank("(2) x * 2", "b", ["x * 2", "2 * x", "x + x"])],
          "(1) map; (2) x * 2",
          "none",
        ),
        open(
          15,
          `Ажлыг устгах товч дарахад дэлгэц шинэчлэгдэхгүй байна.\n\n${jsx('const [todos, setTodos] = useState([\n  { id: 1, text: "Ном унших" },\n  { id: 2, text: "Дасгал хийх" },\n]);\n\nfunction remove(id) {\n  const i = todos.findIndex((x) => x.id === id);\n  todos.splice(i, 1);\n  setTodos(todos);\n}')}\n\n(а) Яагаад?\n\n(б) Кодын аль хэсэг React-ийн зарчмыг зөрчсөн бэ?\n\n(в) \`remove\`-ийг зөв бичнэ үү.`,
          ["(а) ижил reference тул дахин рендерлэхгүй", "(б) splice-ээр state-ийг шууд өөрчилсөн", "(в) filter ашиглан шинэ массив"],
          "(а) setTodos(todos) ижил массив (ижил reference) өгдөг тул React дахин рендерлэхгүй. (б) todos.splice(i, 1) state-ийг шууд өөрчилсөн. (в) setTodos(todos.filter((x) => x.id !== id));",
        ),
        open(
          16,
          `Color picker апп: хэрэглэгч өнгө сонгоход хайрцагны өнгө солигдож, сонгосон өнгөний код (жишээ нь #ff0000) харагдах ёстой. Ганаа, Тэмүүжин хоёр доорх байдлаар бичжээ. Аль арга нь энэ шаардлагад илүү тохирох вэ? Хоёр шалтгаанаар үндэслэнэ үү.\n\n${two("Ганаа", 'const [color, setColor] = useState("#ff0000");\n\n<input type="color" value={color}\n  onChange={(e) => setColor(e.target.value)} />\n<div style={{ background: color }} />\n<p>{color}</p>', "Тэмүүжин", 'let color = "#ff0000";\n\n<input type="color"\n  onChange={(e) => (color = e.target.value)} />\n<div style={{ background: color }} />\n<p>{color}</p>')}`,
          ["Ганаагийн аргыг сонгосон", "State + setter дахин рендерлэдэг гэсэн шалтгаан", "Энгийн хувьсагч дэлгэцийг шинэчлэхгүйг тайлбарласан"],
          "Ганаагийн арга. (1) Өнгө state-д хадгалагдаж, setColor дуудагдахад хайрцаг, код хоёулаа дахин рендерлэгдэнэ. (2) Тэмүүжингийн энгийн хувьсагч өөрчлөгдөхөд React мэдэхгүй тул дэлгэц шинэчлэгдэхгүй, мөн рендер бүрт \"#ff0000\" болж буцна.",
        ),
        open(
          17,
          "To-do list апп бүтээх `TodoApp` компонент бичнэ үү.\n\n- Input талбар ба «Нэмэх» товчоор шинэ ажил нэмнэ (эхэндээ дуусаагүй).\n- Ажил бүрийн хажууд checkbox: чагтлахад ажил дууссан болж, текст нь зураастай (line-through) харагдана.\n- Жагсаалтын доор «Үлдсэн: N» гэж дуусаагүй ажлын тоог харуулна.",
          [
            "Жагсаалтын state (useState([]))",
            "Input-ийн state, controlled input",
            "Нэмэх: шинэ массив, done: false",
            "map ашиглан key-тэй рендерлэсэн",
            "Toggle: map + { ...t, done: !t.done }",
            "Нөхцөлт line-through загвар",
            "Үлдсэн тоо: filter(!done).length",
            "JSX бүтэц зөв (нэг эцэг элемент, onChange функц)",
          ],
          'function TodoApp() {\n  const [todos, setTodos] = useState([]);\n  const [text, setText] = useState("");\n  function add() {\n    setTodos([...todos, { id: Date.now(), text, done: false }]);\n    setText("");\n  }\n  function toggle(id) {\n    setTodos(todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));\n  }\n  return (\n    <div>\n      <input value={text} onChange={(e) => setText(e.target.value)} />\n      <button onClick={add}>Нэмэх</button>\n      <ul>\n        {todos.map((t) => (\n          <li key={t.id}>\n            <input type="checkbox" checked={t.done} onChange={() => toggle(t.id)} />\n            <span style={{ textDecoration: t.done ? "line-through" : "none" }}>{t.text}</span>\n          </li>\n        ))}\n      </ul>\n      <p>Үлдсэн: {todos.filter((t) => !t.done).length}</p>\n    </div>\n  );\n}',
          jsxCode,
        ),
      ],
    },
  },
};

export default grade12;
