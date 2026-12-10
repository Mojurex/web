// 8_р_анги_ХӨ_2_{А,Б}_хувилбар_шалгалт_ба_түлхүүр.pdf-ээс хөрвүүлсэв.
import type { GradeContent, Unit } from "../types";
import { blank, mcq, open, term2Notes } from "./shared";

const units: Unit[] = [
  { name: "Псевдокодоос Python руу", questions: "1–8", points: 11 },
  { name: "Программ 1: Төлбөр тооцох", questions: "9–12", points: 8 },
  { name: "Программ 2: Тооны асуулт (quiz)", questions: "13–16", points: 7 },
  { name: "Нэгдсэн даалгавар", questions: "17", points: 4 },
];

const py = { code: "python" } as const;
const pseudo = (s: string) => `**ПСЕВДОКОД**\n\n\`\`\`\n${s}\n\`\`\``;

const hotel = "Зочид буудлын программ: «single» өрөө нэг шөнө 100, «double» өрөө нэг шөнө 150 (мянган төгрөгөөр).";
const hotelCode = (a: string, b: string) =>
  `\`\`\`python\nroom = input("Өрөөний төрөл (single/double): ")\nnights = int(input("Шөнийн тоо: "))\nif room == "single":\n    cost = ${a}\nelse:\n    cost = ${b}\nprint("Төлбөр:", cost)\n\`\`\``;
const memberCode =
  '```python\nif member == "gold":\n    cost = cost * 0.8\nelif member == "silver":\n    cost = cost * 0.9\nelse:\n    cost = cost * 0.95\n```';

const cinema = "Кино театрын программ: «adult» тасалбар 15, «child» тасалбар 8 (мянган төгрөгөөр).";
const cinemaCode = (a: string, b: string) =>
  `\`\`\`python\nticket = input("Тасалбар (adult/child): ")\ncount = int(input("Тоо: "))\nif ticket == "adult":\n    cost = ${a}\nelse:\n    cost = ${b}\nprint("Төлбөр:", cost)\n\`\`\``;
const cardCode =
  '```python\nif card == "vip":\n    cost = cost * 0.7\nelif card == "student":\n    cost = cost * 0.85\nelse:\n    cost = cost * 0.95\n```';

const grade8: GradeContent = {
  grade: 8,
  term: 2,
  roman: "VIII",
  topic: "Псевдокод → Python",
  sectionAMinutes: 40,
  sectionBMinutes: 0,
  notes: [
    ...term2Notes,
    "Хөрвүүлэх, бичих даалгаварт хашилт, том жижиг үсгийн жижиг алдааг 0.5 онооноос илүү хасахгүй; int(), хоёр цэг, догол мөр, логик зөв эсэхийг шалгуурын дагуу үнэлнэ.",
  ],
  variants: {
    A: {
      units,
      sectionB: [],
      sectionA: [
        mcq(1, "Псевдокодын OUTPUT командтай ижил үүрэгтэй Python функц аль нь вэ?", ["input()", "print()", "int()", "str()"], "Б"),
        mcq(
          2,
          'Дараах код алдаа өгч байна. Шалтгаан нь юу вэ?\n\n```python\nage = input("Нас: ")\nprint(age + 1)\n```',
          [
            "input() текст (str) буцаадаг тул тоотой нэмэх боломжгүй",
            "print() дотор тооцоо хийж болохгүй",
            "Хувьсагчийн нэрийг age гэж өгч болохгүй",
            "input() дотор текст бичиж болохгүй",
          ],
          "А",
        ),
        open(
          3,
          `Дараах псевдокодыг Python руу хөрвүүлнэ үү.\n\n${pseudo("INPUT Length\nINPUT Width\nArea ← Length * Width\nOUTPUT Area")}`,
          ["Хоёр оролтыг int(input())-ээр", "area = length * width, print(area)"],
          "length = int(input())\nwidth = int(input())\narea = length * width\nprint(area)",
          py,
        ),
        mcq(4, "Псевдокодын ELSEIF Python-д юу болж бичигддэг вэ?", ["else if", "elseif", "elif", "then"], "В"),
        mcq(
          5,
          "Python-д `if`-ийн доорх мөрүүдийг яагаад догол мөрөөр (indent) бичдэг вэ?",
          ["Тэр мөрүүдийг тайлбар (comment) болгодог", "Зөвхөн кодыг гоё харагдуулах зорилготой", "Программыг хурдан ажиллуулдаг", "Аль мөрүүд if-ийн биед хамаарахыг заадаг"],
          "Г",
        ),
        open(
          6,
          `Дараах псевдокодыг Python руу хөрвүүлнэ үү.\n\n${pseudo('INPUT Temp\nIF Temp > 25\n  THEN\n    OUTPUT "Халуун"\n  ELSEIF Temp > 10\n    OUTPUT "Дулаан"\n  ELSE\n    OUTPUT "Хүйтэн"\nENDIF')}`,
          ["int(input()), if / elif / else хоёр цэгтэй", "Догол мөр, 3 гаралт зөв"],
          'temp = int(input())\nif temp > 25:\n    print("Халуун")\nelif temp > 10:\n    print("Дулаан")\nelse:\n    print("Хүйтэн")',
          py,
        ),
        mcq(7, "`a = 5` байна. Аль илэрхийлэл True утгатай вэ?", ["a > 3 and a < 10", "a > 6 or a < 2", "a > 3 and a > 8", "a == 4 or a == 6"], "А"),
        open(
          8,
          '12-оос доош настай ЭСВЭЛ 60 ба түүнээс дээш настай хүн хөнгөлөлттэй тасалбар авна. Дараах код хэнд ч «Хөнгөлөлттэй» гэж хэвлэхгүй байна. Яагаад? Кодыг засаж бичнэ үү.\n\n```python\nage = int(input("Нас: "))\nif age < 12 and age >= 60:\n    print("Хөнгөлөлттэй")\nelse:\n    print("Энгийн")\n```',
          ["Хоёр нөхцөл зэрэг биелэх боломжгүйг тайлбарласан", "and → or"],
          "Нэг хүн 12-оос бага, 60-аас их зэрэг байх боломжгүй. and-ийг or болгоно.",
          py,
        ),
        open(
          9,
          `${hotel}\n\nХоосон зайг нөхөж бичнэ үү.\n\n${hotelCode("(1)", "(2)")}\n\n(1): {{a}}\n\n(2): {{b}}`,
          [blank("100 * nights", "a", ["100 * nights", "nights * 100"]), blank("150 * nights", "b", ["150 * nights", "nights * 150"])],
          "(1) 100 * nights; (2) 150 * nights",
          "none",
        ),
        open(
          10,
          `${hotel}\n\nСурагч доорх программын 2-р мөрийг \`nights = input("Шөнийн тоо: ")\` гэж (\`int()\`-гүй) бичжээ. Хэрэглэгч «single», «2» гэж оруулбал \`cost\` ямар утгатай болох вэ? Яагаад ийм болохыг тайлбарлана уу.\n\n${hotelCode("100 * nights", "150 * nights")}`,
          ["«222…» (100 удаа давтагдсан текст)", "input() текст буцаадаг, int() хэрэгтэйг тайлбарласан"],
          "«2» текст 100 удаа давтагдсан «222…2» болно. input() текст буцаадаг; текст × тоо = давталт; int() хэрэгтэй.",
        ),
        open(
          11,
          `Гишүүнчлэлийн хөнгөлөлтийн код доор байна. Хөнгөлөлтөөс өмнөх \`cost = 500\` үед (а) \`member = "gold"\`, (б) \`member = "none"\` бол эцсийн \`cost\` хэд болох вэ?\n\n${memberCode}\n\n(а): {{a}}\n\n(б): {{b}}`,
          [blank("(а) 400", "a", ["400", "400.0"]), blank("(б) 475", "b", ["475", "475.0"])],
          "(а) 400; (б) 475",
          "none",
        ),
        open(
          12,
          `Тэмүүлэн 11-р даалгаврын кодыг доорх байдлаар бичжээ. \`member = "gold"\`, \`cost = 500\` үед түүний код зөв дүн гаргах уу? 11-р даалгаврын кодтой (доор) харьцуулж, аль нь зөвийг шалтгаантай нь тайлбарлана уу.\n\n**Тэмүүлэнгийн код**\n\n\`\`\`python\nif member == "gold":\n    cost = cost * 0.8\nif member == "silver":\n    cost = cost * 0.9\nelse:\n    cost = cost * 0.95\n\`\`\`\n\n**11-р даалгаврын код**\n\n${memberCode}`,
          ["380 гарч, хөнгөлөлт давхардахыг тайлбарласан", "elif хувилбар зөв, нэг салаа ажилладаг"],
          "Буруу: gold-д 0.8, дараа нь else-ийн 0.95 дахин ажиллаж 380 гарна. 11-р даалгаврын elif хувилбар зөв — зөвхөн нэг салаа ажиллана.",
        ),
        mcq(
          13,
          "Quiz программ дахь `correct = correct + 1` мөрийн үүрэг юу вэ?",
          ["correct хувьсагчийг 1 болгож эхлүүлнэ", "Хэрэглэгчийн хариултыг шалгана", "Зөв хариултын тоог 1-ээр нэмэгдүүлнэ", "Асуултын тоог хэвлэнэ"],
          "В",
        ),
        open(
          14,
          'Хоосон зайг нөхөж бичнэ үү.\n\n```python\ncorrect = 0\nanswer = int(input("3 + 4 = "))\nif answer == 7:\n    (1)\nanswer = int(input("5 × 2 = "))\nif (2):\n    correct = correct + 1\nprint("Зөв хариулт:", correct)\n```\n\n(1): {{a}}\n\n(2): {{b}}',
          [blank("correct = correct + 1", "a", ["correct = correct + 1", "correct += 1"]), blank("answer == 10", "b", ["answer == 10", "10 == answer"])],
          "(1) correct = correct + 1; (2) answer == 10",
          "none",
        ),
        open(
          15,
          `Дараах псевдокод сурагчийн нэр болон зөв хариултын тоог хэвлэх зорилготой. Логик алдааг олж, засварласан мөрийг бичнэ үү.\n\n${pseudo('Correct ← 0\nINPUT Name\nINPUT Answer\nIF Answer = 12\n  THEN\n    Correct ← Correct + 1\nENDIF\nOUTPUT Name, " таны оноо: ", Answer')}`,
          ["Алдааг (Answer хэвлэж буй) олсон", "Correct хэвлэхээр зассан"],
          'Сүүлийн мөр Answer-ийг хэвлэж байна → OUTPUT Name, " таны оноо: ", Correct',
        ),
        open(
          16,
          'Хоёр сурагч үр дүнг нэртэй нь хэвлэх мөрийг доорх байдлаар бичжээ (`name = "Сараа"`, `correct = 2`). Аль мөр нь алдаагүй ажиллах вэ? Нөгөө мөр нь яагаад алдаа өгөхийг тайлбарлана уу.\n\n```python\n# А хувилбар\nprint("Сайн байна " + name + ", оноо: " + correct)\n# Б хувилбар\nprint("Сайн байна", name + ", оноо:", correct)\n```',
          ["Б хувилбарыг сонгосон", "str + int → TypeError, str() эсвэл таслал хэрэгтэйг тайлбарласан"],
          "Б ажиллана. А-д текст + бүхэл тоо нэмж TypeError гарна; str(correct) эсвэл таслал хэрэгтэй.",
        ),
        open(
          17,
          `Дараах псевдокодыг бүтэн, ажилладаг Python программ болгон хөрвүүлнэ үү. Мөн өргөтгөл нэмнэ: шөнийн тоо 0 эсвэл түүнээс бага бол «Буруу утга» гэж хэвлээд, төлбөр бодохгүй.\n\n${pseudo('INPUT Name\nINPUT Nights\nINPUT Member\nTotal ← Nights * 100\nIF Member = "gold"\n  THEN\n    Total ← Total * 0.8\n  ELSEIF Member = "silver"\n    Total ← Total * 0.9\n  ELSE\n    Total ← Total * 0.95\nENDIF\nOUTPUT Name, " таны төлөх дүн: ", Total')}`,
          ["int(input()) бүхий оролт", "if / elif / else хөнгөлөлт зөв", "Нэртэй нь гаралт", "if nights <= 0: «Буруу утга», бусад үед төлбөр бодно"],
          'name = input("Нэр: ")\nnights = int(input("Шөнийн тоо: "))\nmember = input("Гишүүнчлэл: ")\nif nights <= 0:\n    print("Буруу утга")\nelse:\n    total = nights * 100\n    if member == "gold":\n        total = total * 0.8\n    elif member == "silver":\n        total = total * 0.9\n    else:\n        total = total * 0.95\n    print(name, "таны төлөх дүн:", total)',
          py,
        ),
      ],
    },
    B: {
      units,
      sectionB: [],
      sectionA: [
        mcq(1, "Псевдокодын INPUT командтай ижил үүрэгтэй Python функц аль нь вэ?", ["input()", "int()", "print()", "str()"], "А"),
        mcq(2, 'Хэрэглэгч 5 гэж оруулбал дараах код юу хэвлэх вэ?\n\n```python\nn = input("Тоо: ")\nprint(n * 2)\n```', ["10", "55", "Алдаа гарна", "52"], "Б"),
        open(
          3,
          `Дараах псевдокодыг Python руу хөрвүүлнэ үү.\n\n${pseudo("INPUT Price\nINPUT Count\nTotal ← Price * Count\nOUTPUT Total")}`,
          ["Хоёр оролтыг int(input())-ээр", "total = price * count, print(total)"],
          "price = int(input())\ncount = int(input())\ntotal = price * count\nprint(total)",
          py,
        ),
        mcq(
          4,
          "Псевдокодын ENDIF Python-д хэрхэн илэрхийлэгддэг вэ?",
          ["endif гэж бичнэ", "} тэмдгээр", "end гэж бичнэ", "Тусдаа үг байхгүй; догол мөр дуусахад нөхцөл дуусна"],
          "Г",
        ),
        mcq(
          5,
          "Python-д `if` мөрийн төгсгөлд яагаад хоёр цэг (`:`) тавьдаг вэ?",
          ["Мөрийг тайлбар болгодог", "Нөхцөлийн бие (догол мөртэй хэсэг) эхэлж байгааг заадаг", "Хоёр утгыг харьцуулдаг", "Программыг зогсоодог"],
          "Б",
        ),
        open(
          6,
          `Дараах псевдокодыг Python руу хөрвүүлнэ үү.\n\n${pseudo('INPUT Score\nIF Score >= 90\n  THEN\n    OUTPUT "Онц"\n  ELSEIF Score >= 70\n    OUTPUT "Сайн"\n  ELSE\n    OUTPUT "Хангалттай"\nENDIF')}`,
          ["int(input()), if / elif / else хоёр цэгтэй", "Догол мөр, 3 гаралт зөв"],
          'score = int(input())\nif score >= 90:\n    print("Онц")\nelif score >= 70:\n    print("Сайн")\nelse:\n    print("Хангалттай")',
          py,
        ),
        mcq(7, "`b = 12` байна. Аль илэрхийлэл True утгатай вэ?", ["b > 10 and b < 12", "b < 5 or b > 20", "b > 10 or b < 5", "b == 11 and b > 0"], "В"),
        open(
          8,
          '10 ба түүнээс дээш БӨГӨӨД 15-аас доош настай хүүхэд тэмцээнд оролцоно. Дараах код хэнд ч «Оролцоно» гэж хэвлэж байна. Яагаад? Кодыг засаж бичнэ үү.\n\n```python\nage = int(input("Нас: "))\nif age >= 10 or age < 15:\n    print("Оролцоно")\nelse:\n    print("Оролцохгүй")\n```',
          ["Нөхцөл үргэлж үнэн болохыг тайлбарласан", "or → and"],
          "Ямар ч тоо 10-аас их эсвэл 15-аас бага байх тул нөхцөл үргэлж үнэн. or-ийг and болгоно.",
          py,
        ),
        open(
          9,
          `${cinema}\n\nХоосон зайг нөхөж бичнэ үү.\n\n${cinemaCode("(1)", "(2)")}\n\n(1): {{a}}\n\n(2): {{b}}`,
          [blank("15 * count", "a", ["15 * count", "count * 15"]), blank("8 * count", "b", ["8 * count", "count * 8"])],
          "(1) 15 * count; (2) 8 * count",
          "none",
        ),
        open(
          10,
          `${cinema}\n\nСурагч доорх программын 2-р мөрийг \`count = input("Тоо: ")\` гэж (\`int()\`-гүй) бичжээ. Хэрэглэгч «adult», «3» гэж оруулбал \`cost\` ямар утгатай болох вэ? Яагаад ийм болохыг тайлбарлана уу.\n\n${cinemaCode("15 * count", "8 * count")}`,
          ["«333…» (15 удаа давтагдсан текст)", "input() текст буцаадаг, int() хэрэгтэйг тайлбарласан"],
          "«3» текст 15 удаа давтагдсан «333333333333333» болно. input() текст буцаадаг; текст × тоо = давталт; int() хэрэгтэй.",
        ),
        open(
          11,
          `Картын хөнгөлөлтийн код доор байна. Хөнгөлөлтөөс өмнөх \`cost = 200\` үед (а) \`card = "student"\`, (б) \`card = "none"\` бол эцсийн \`cost\` хэд болох вэ?\n\n${cardCode}\n\n(а): {{a}}\n\n(б): {{b}}`,
          [blank("(а) 170", "a", ["170", "170.0"]), blank("(б) 190", "b", ["190", "190.0"])],
          "(а) 170; (б) 190",
          "none",
        ),
        open(
          12,
          `Анужин 11-р даалгаврын кодыг доорх байдлаар бичжээ. \`card = "vip"\`, \`cost = 200\` үед түүний код зөв дүн гаргах уу? 11-р даалгаврын кодтой (доор) харьцуулж, аль нь зөвийг шалтгаантай нь тайлбарлана уу.\n\n**Анужингийн код**\n\n\`\`\`python\nif card == "vip":\n    cost = cost * 0.7\nif card == "student":\n    cost = cost * 0.85\nelse:\n    cost = cost * 0.95\n\`\`\`\n\n**11-р даалгаврын код**\n\n${cardCode}`,
          ["133 гарч, хөнгөлөлт давхардахыг тайлбарласан", "elif хувилбар зөв, нэг салаа ажилладаг"],
          "Буруу: vip-д 0.7, дараа нь else-ийн 0.95 дахин ажиллаж 133 гарна (140 байх ёстой). 11-р даалгаврын elif хувилбар зөв — зөвхөн нэг салаа ажиллана.",
        ),
        mcq(13, "Дараах мөрүүд ажилласны дараа `correct` хэд болох вэ?\n\n```python\ncorrect = 0\ncorrect = correct + 1\ncorrect = correct + 1\n```", ["2", "1", "0", "11"], "А"),
        open(
          14,
          'Хоосон зайг нөхөж бичнэ үү.\n\n```python\ncorrect = 0\nanswer = int(input("6 × 3 = "))\nif answer == (1):\n    correct = correct + 1\nanswer = int(input("10 − 4 = "))\nif answer == 6:\n    (2)\nprint("Зөв хариулт:", correct)\n```\n\n(1): {{a}}\n\n(2): {{b}}',
          [blank("18", "a", ["18"]), blank("correct = correct + 1", "b", ["correct = correct + 1", "correct += 1"])],
          "(1) 18; (2) correct = correct + 1",
          "none",
        ),
        open(
          15,
          `Дараах псевдокод сурагчийн нэр болон зөв хариултын тоог хэвлэх зорилготой. Зөв хариулсан ч үргэлж 0 оноо хэвлэгдэж байна. Логик алдааг олж, хэрхэн засахыг бичнэ үү.\n\n${pseudo('INPUT Name\nINPUT Answer\nIF Answer = 8\n  THEN\n    Correct ← Correct + 1\nENDIF\nCorrect ← 0\nOUTPUT Name, " таны оноо: ", Correct')}`,
          ["Тэглэх мөр буруу байрлалтайг олсон", "Эхэнд шилжүүлж зассан"],
          "Correct ← 0 нь IF-ийн дараа байгаа тул оноог тэглэнэ. Энэ мөрийг программын эхэнд шилжүүлнэ.",
        ),
        open(
          16,
          'Хоёр сурагч үр дүнг хэвлэх мөрийг доорх байдлаар бичжээ (`correct = 2`). Аль мөр нь алдаагүй ажиллах вэ? Нөгөө мөр нь яагаад алдаа өгөхийг тайлбарлана уу.\n\n```python\n# А хувилбар\nprint("Оноо: " + str(correct) + "/2")\n# Б хувилбар\nprint("Оноо: " + correct + "/2")\n```',
          ["А хувилбарыг сонгосон", "str + int → TypeError, str() хэрэгтэйг тайлбарласан"],
          "А ажиллана. Б-д текст + бүхэл тоо нэмж TypeError гарна; str(correct) хэрэгтэй.",
        ),
        open(
          17,
          `Дараах псевдокодыг бүтэн, ажилладаг Python программ болгон хөрвүүлнэ үү. Мөн өргөтгөл нэмнэ: тасалбарын тоо 10-аас их бол «Нэг удаад 10-аас ихгүй» гэж хэвлээд, төлбөр бодохгүй.\n\n${pseudo('INPUT Name\nINPUT Count\nINPUT Card\nTotal ← Count * 15\nIF Card = "vip"\n  THEN\n    Total ← Total * 0.7\n  ELSEIF Card = "student"\n    Total ← Total * 0.85\n  ELSE\n    Total ← Total * 0.95\nENDIF\nOUTPUT Name, " таны төлөх дүн: ", Total')}`,
          ["int(input()) бүхий оролт", "if / elif / else хөнгөлөлт зөв", "Нэртэй нь гаралт", "if count > 10: анхааруулга, бусад үед төлбөр бодно"],
          'name = input("Нэр: ")\ncount = int(input("Тасалбарын тоо: "))\ncard = input("Карт: ")\nif count > 10:\n    print("Нэг удаад 10-аас ихгүй")\nelse:\n    total = count * 15\n    if card == "vip":\n        total = total * 0.7\n    elif card == "student":\n        total = total * 0.85\n    else:\n        total = total * 0.95\n    print(name, "таны төлөх дүн:", total)',
          py,
        ),
      ],
    },
  },
};

export default grade8;
