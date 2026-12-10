// 4_р_анги_ХӨ_2_{А,Б}_хувилбар_шалгалт_ба_түлхүүр.pdf-ээс хөрвүүлсэв.
import type { GradeContent, Unit } from "../types";
import { blank, mcq, open, term2Notes } from "./shared";

const units: Unit[] = [
  { name: "Scratch орчин ба хөдөлгөөн", questions: "1–9", points: 12 },
  { name: "Давталт ба нөхцөл", questions: "10–15", points: 9 },
  { name: "Санамсаргүй байрлал", questions: "16–18", points: 4 },
  { name: "Нэгдсэн жижиг төсөл", questions: "19–20", points: 5 },
];

const grade4: GradeContent = {
  grade: 4,
  term: 2,
  classes: ["4-1"],
  roman: "IV",
  topic: "Scratch: хөдөлгөөн, давталт, нөхцөл",
  sectionAMinutes: 40,
  sectionBMinutes: 0,
  notes: [...term2Notes, "Скриптийн хариултад блокийн нэрийг англиар бичнэ."],
  variants: {
    A: {
      units,
      sectionB: [],
      sectionA: [
        mcq(1, "Scratch-ийн тайзны яг төв цэгийн координат аль нь вэ?", ["x: 0, y: 0", "x: 240, y: 180", "x: 100, y: 100", "x: −240, y: −180"], "А"),
        mcq(2, "Дүрийн баруун–зүүн (хэвтээ) байрлалыг аль утга заадаг вэ?", ["direction", "y", "x", "size"], "В"),
        mcq(3, "Дүр x: 100, y: −50 байрлалд байна. Дүр тайзны аль хэсэгт байгаа вэ?", ["Баруун дээд", "Баруун доод", "Зүүн дээд", "Зүүн доод"], "Б"),
        mcq(4, "`point in direction 90` блок ажиллахад дүр аль тийш харах вэ?", ["Баруун", "Зүүн", "Дээш", "Доош"], "А"),
        mcq(5, "Дүр x: 0 байрлалд байна. `change x by -10` блокийг 3 удаа ажиллуулбал x хэд болох вэ?", ["30", "−10", "−30", "10"], "В"),
        open(
          6,
          "Зүүн сум дарахад дүр зүүн тийш харж, зүүн тийш 10 алхах ёстой. Доорх блокуудаас хэрэгтэй 2-ыг сонгож, `when left arrow key pressed` блокийн доор дарааллаар нь бичнэ үү.\n\nБлокууд: `point in direction 90` · `change x by 10` · `change y by 10` · `point in direction -90` · `change x by -10`\n\n```scratch\nwhen left arrow key pressed\n___\n___\n```\n\n1-р блок: {{b1}}\n\n2-р блок: {{b2}}",
          [blank("point in direction -90", "b1", ["point in direction -90", "point direction -90", "direction -90"]), blank("change x by -10", "b2", ["change x by -10", "change x -10", "x by -10"])],
          "point in direction -90, change x by -10",
          "none",
        ),
        mcq(7, "`next costume` блок юу хийдэг вэ?", ["Дүрийг нууна", "Тайзанд шинэ дүр нэмнэ", "Тайзны дэвсгэрийг солино", "Дүрийг дараагийн хувцас (костюм) руу шилжүүлнэ"], "Г"),
        open(
          8,
          "Баруун сум дарахад дүр алхаж буй мэт харагдах ёстой. Хоосон нүдийг нөхөж бичнэ үү.\n\n```scratch\nwhen right arrow key pressed\npoint in direction 90\nchange x by (1)\n___\nwait 0.1 seconds\n```\n\n(1) тоо: {{x}}\n\nХоосон блок: {{b}}",
          [blank("change x by 10", "x", ["10", "change x by 10"]), blank("next costume", "b", ["next costume", "next costum", "costume"])],
          "10, next costume",
          "none",
        ),
        open(
          9,
          "Тэмүүжин дүрээ алхуулах гэж доорх скриптийг бичжээ. Дүр хөдөлж байгаа ч хөл нь хэт хурдан солигдож, алхаж буй мэт харагдахгүй байна. Ямар блок дутуу байна, түүнийг хаана нэмэх вэ? Яагаад гэдгийг тайлбарлана уу.\n\n```scratch\nwhen green flag clicked\nforever\n  change x by 10\n  next costume\n```",
          ["wait блок дутууг олж, next costume-ийн дараа нэмсэн", "Яагаад гэдгийг зөв тайлбарласан"],
          "wait 0.1 seconds дутуу; next costume-ийн дараа forever дотор нэмнэ. Хүлээлтгүй бол костюм хэт хурдан солигдож нүдэнд харагдахгүй.",
        ),
        mcq(10, "Доторх блокуудыг зогсолтгүй дахин дахин ажиллуулдаг блок аль нь вэ?", ["repeat 10", "forever", "wait 1 seconds", "when green flag clicked"], "Б"),
        mcq(11, "`if on edge, bounce` блок юу хийдэг вэ?", ["Дүр тайзны төв рүү очно", "Дүр үсэрнэ", "Дүр тайзны ирмэгт хүрвэл эргэж буцна", "Дүр алга болно"], "В"),
        open(
          12,
          "Ногоон туг дарахад дүр тайзан дээр зогсолтгүй явж, ирмэгт хүрэхээрээ эргэж буцдаг байх ёстой. Доорх блокуудыг ашиглан скриптийг бүтэн бичнэ үү (мөр бүрт нэг блок, дотор нь орох блокийг 2 зайгаар догол мөрөөр бичнэ).\n\nБлокууд: `when green flag clicked` · `forever` · `move 10 steps` · `if on edge, bounce`",
          ["when green flag clicked-ийн доор forever", "forever дотор move 10 steps + if on edge, bounce"],
          "when green flag clicked → forever { move 10 steps, if on edge, bounce }",
        ),
        mcq(
          13,
          "Муурын скрипт доорх байдалтай байна. Муур хэзээ «Yum!» гэж хэлэх вэ?\n\n```scratch\nwhen green flag clicked\nforever\n  if <touching Apple?> then\n    say Yum!\n```",
          ["Үргэлж", "Алим (Apple) дүрд хүрсэн үед", "Хулганаар дарах үед", "Хэзээ ч хэлэхгүй"],
          "Б",
        ),
        open(
          14,
          "Сумтай товчоор дүрийг баруун, зүүн тийш хөдөлгөх скриптийн хоосон зайг нөхөж бичнэ үү.\n\n```scratch\nwhen green flag clicked\nforever\n  if <key [ (1) ] pressed?> then\n    change x by 10\n  if <key [left arrow] pressed?> then\n    change x by (2)\n```\n\n(1): {{k}}\n\n(2): {{n}}",
          [blank("right arrow", "k", ["right arrow", "right arrow key", "~right"]), blank("-10", "n", ["-10"])],
          "(1) right arrow, (2) -10",
          "none",
        ),
        open(
          15,
          "Сараагийн скрипт доорх байдалтай. Ногоон туг дарсны дараа баруун сум дарахад дүр огт хөдлөхгүй байна. Яагаад хөдлөхгүй байна вэ? Скриптийг хэрхэн засах вэ?\n\n```scratch\nwhen green flag clicked\nif <key [right arrow] pressed?> then\n  change x by 10\n```",
          ["Нөхцөл ганц удаа шалгагддагийг тайлбарласан", "if-ийг forever дотор хийж зассан"],
          "forever байхгүй тул нөхцөл туг дарах агшинд нэг л удаа шалгагдана. if блокийг forever дотор хийнэ.",
        ),
        mcq(16, "Дүрийг тайзны санамсаргүй нэг цэг рүү шууд шилжүүлэх блок аль нь вэ?", ["point in direction 90", "go to x: 0 y: 0", "change x by 10", "go to random position"], "Г"),
        mcq(
          17,
          "`go to x: (pick random -240 to 240) y: 0` блок ажиллахад дүр хаана очих вэ?",
          ["Тайзны хаа ч хамаагүй цэгт", "Тайзны дундах хэвтээ шугам (y = 0) дээрх санамсаргүй цэгт", "Үргэлж тайзны төвд", "Тайзны дээд ирмэгт"],
          "Б",
        ),
        open(
          18,
          "Алим дүр тайзны дээд хэсэгт (y = 150) гарч ирэх ёстой, харин x нь −200-аас 200-ийн хооронд санамсаргүй байх ёстой. Энэ үйлдлийг хийх нэг блокийг бүтэн бичнэ үү.",
          ["x-д pick random -200 to 200", "y = 150"],
          "go to x: (pick random -200 to 200) y: 150",
        ),
        open(
          19,
          "Бат, Сараа хоёр «сумаар баруун тийш алхдаг муур» хийжээ. Аль скрипт нь илүү сайн алхах анимаци үүсгэх вэ? Хоёр шалтгаанаар тайлбарлана уу.\n\n**Бат**\n\n```scratch\nwhen green flag clicked\nforever\n  if <key [right arrow] pressed?> then\n    change x by 10\n    next costume\n```\n\n**Сараа**\n\n```scratch\nwhen green flag clicked\nforever\n  if <key [right arrow] pressed?> then\n    point in direction 90\n    change x by 10\n    next costume\n    wait 0.1 seconds\n```",
          ["Сараагийнхыг сонгосон", "2 шалтгаан (чиглэл, wait) зөв"],
          "Сараа. Чиглэлээ баруун тийш засдаг, wait тул алхаа нүдэнд харагдана.",
        ),
        open(
          20,
          "«Муур алим цуглуулна» тоглоомын скриптийг бичнэ үү. Хоёр дүрийн скриптийг тус тусад нь бичнэ.\n\n- **Муур:** баруун, зүүн сумаар тухайн тийшээ харж алхана (`next costume` ашиглаж, алхаж буй мэт харагдана).\n- **Алим:** мууртай хүрэх бүртээ тайзны санамсаргүй байрлал руу шилжинэ.",
          [
            "Муур: forever + if key pressed, чиглэл + change x хоёр талд",
            "Муур: next costume + wait",
            "Алим: forever + if touching Cat + go to random position",
          ],
          "Муур: forever { if right arrow → point 90, change x 10, next costume, wait 0.1; if left arrow → point −90, change x −10, next costume, wait 0.1 }. Алим: forever { if touching Cat → go to random position }.",
        ),
      ],
    },
    B: {
      units,
      sectionB: [],
      sectionA: [
        mcq(1, "Scratch-ийн тайзны баруун ДЭЭД булангийн координат аль нь вэ?", ["x: −240, y: 180", "x: 0, y: 0", "x: 240, y: −180", "x: 240, y: 180"], "Г"),
        mcq(2, "Дүрийн дээш–доош (босоо) байрлалыг аль утга заадаг вэ?", ["direction", "y", "x", "size"], "Б"),
        mcq(3, "Дүр x: −120, y: 90 байрлалд байна. Дүр тайзны аль хэсэгт байгаа вэ?", ["Баруун дээд", "Баруун доод", "Зүүн дээд", "Зүүн доод"], "В"),
        mcq(4, "`point in direction -90` блок ажиллахад дүр аль тийш харах вэ?", ["Баруун", "Зүүн", "Дээш", "Доош"], "Б"),
        mcq(5, "Дүр x: 50 байрлалд байна. `change x by 10` блокийг 4 удаа ажиллуулбал x хэд болох вэ?", ["90", "60", "40", "14"], "А"),
        open(
          6,
          "Баруун сум дарахад дүр баруун тийш харж, баруун тийш 10 алхах ёстой. Доорх блокуудаас хэрэгтэй 2-ыг сонгож, `when right arrow key pressed` блокийн доор дарааллаар нь бичнэ үү.\n\nБлокууд: `point in direction -90` · `change y by -10` · `change x by 10` · `point in direction 90` · `change x by -10`\n\n```scratch\nwhen right arrow key pressed\n___\n___\n```\n\n1-р блок: {{b1}}\n\n2-р блок: {{b2}}",
          [blank("point in direction 90", "b1", ["point in direction 90", "point direction 90", "direction 90"]), blank("change x by 10", "b2", ["change x by 10", "change x 10", "x by 10"])],
          "point in direction 90, change x by 10",
          "none",
        ),
        mcq(7, "Алхаж буй анимацид `wait 0.1 seconds` блок ямар үүрэгтэй вэ?", ["Дүрийг тайзнаас нууна", "Дэвсгэрийг солино", "Програмыг бүр зогсооно", "Костюм солигдохыг нүдэнд харагдахуйц удаашруулна"], "Г"),
        open(
          8,
          "Зүүн сум дарахад дүр алхаж буй мэт харагдах ёстой. Хоосон нүдийг нөхөж бичнэ үү.\n\n```scratch\nwhen left arrow key pressed\npoint in direction (1)\nchange x by (2)\nnext costume\nwait 0.1 seconds\n```\n\n(1): {{d}}\n\n(2): {{x}}",
          [blank("point in direction -90", "d", ["-90", "point in direction -90"]), blank("change x by -10", "x", ["-10", "change x by -10"])],
          "(1) -90, (2) -10",
          "none",
        ),
        open(
          9,
          "Болд дүрээ баруун тийш алхуулах гэж доорх скриптийг бичжээ. Баруун сум дарахад дүрийн хөл хөдөлж байгаа ч дүр байрнаасаа шилжихгүй байна. Ямар блок дутуу байна, хаана нэмэх вэ? Яагаад гэдгийг тайлбарлана уу.\n\n```scratch\nwhen right arrow key pressed\npoint in direction 90\nnext costume\nwait 0.1 seconds\n```",
          ["change x by 10 дутууг олж, зөв байрлалд нэмсэн", "x өөрчлөгдөхгүй тул шилжихгүй гэж тайлбарласан"],
          "change x by 10 дутуу; point in direction 90-ийн дараа (эсвэл next costume-ийн өмнө/дараа) нэмнэ. x өөрчлөгдөхгүй бол дүр байрандаа зөвхөн костюмаа солино.",
        ),
        mcq(10, "`forever` блок доторх блокуудаа хэрхэн ажиллуулдаг вэ?", ["Нэг удаа ажиллуулна", "Яг 10 удаа ажиллуулна", "Огт ажиллуулахгүй", "Зогсолтгүй дахин дахин ажиллуулна"], "Г"),
        mcq(
          11,
          "Доорх скрипт ажиллахад дүр юу болох вэ?\n\n```scratch\nwhen green flag clicked\nforever\n  move 10 steps\n```",
          ["Тайзны ирмэгт тулаад цааш явж чадахгүй гацна", "Ирмэгт хүрээд эргэж буцна", "Нэг алхаад зогсоно", "Байрандаа эргэлдэнэ"],
          "А",
        ),
        open(
          12,
          "Ногоон туг дарахад дүр тайзан дээр 5 алхмаар зогсолтгүй явж, ирмэгт хүрэхээрээ эргэж буцдаг байх ёстой. Доорх блокуудаас хэрэгтэйг нь ашиглан скриптийг бүтэн бичнэ үү (нэг блок илүү байгаа; мөр бүрт нэг блок, дотор нь орох блокийг 2 зайгаар догол мөрөөр бичнэ).\n\nБлокууд: `when green flag clicked` · `say Hello!` · `if on edge, bounce` · `forever` · `move 5 steps`",
          ["when green flag clicked-ийн доор forever", "forever дотор move 5 steps + if on edge, bounce"],
          "when green flag clicked → forever { move 5 steps, if on edge, bounce }; say Hello! илүү",
        ),
        mcq(
          13,
          "Дүрийн скрипт доорх байдалтай байна. Дүр хэзээ дээшээ хөдлөх вэ?\n\n```scratch\nwhen green flag clicked\nforever\n  if <key space pressed?> then\n    change y by 10\n```",
          ["Үргэлж", "Хулганаар дарах үед", "Space товч дарж байх үед", "Хэзээ ч хөдлөхгүй"],
          "В",
        ),
        open(
          14,
          "Сумтай товчоор дүрийг дээш, доош хөдөлгөх скриптийн хоосон зайг нөхөж бичнэ үү.\n\n```scratch\nwhen green flag clicked\nforever\n  if <key [up arrow] pressed?> then\n    change y by 10\n  if <key [ (1) ] pressed?> then\n    change y by (2)\n```\n\n(1): {{k}}\n\n(2): {{n}}",
          [blank("down arrow", "k", ["down arrow", "down arrow key", "~down"]), blank("-10", "n", ["-10"])],
          "(1) down arrow, (2) -10",
          "none",
        ),
        open(
          15,
          "Ганбатын скрипт доорх байдалтай. Зүүн сум дарахад дүр зүүн биш, баруун тийш явж байна. Яагаад ийм болж байна вэ? Скриптийг хэрхэн засах вэ?\n\n```scratch\nwhen green flag clicked\nforever\n  if <key [left arrow] pressed?> then\n    change x by 10\n```",
          ["Эерэг тоо x-ийг ихэсгэж баруун тийш хөдөлгөдгийг тайлбарласан", "change x by -10 болгож зассан"],
          "change x by 10 нь x-ийг нэмэгдүүлж баруун тийш хөдөлгөнө. change x by -10 болгож засна.",
        ),
        mcq(16, "`pick random 1 to 10` блок ямар утга өгөх вэ?", ["Үргэлж 10", "1-ээс 10 хүртэлх санамсаргүй нэг тоо", "1, 2, …, 10 бүгдийг", "Үргэлж 1"], "Б"),
        mcq(
          17,
          "`go to x: 0 y: (pick random -180 to 180)` блок ажиллахад дүр хаана очих вэ?",
          ["Тайзны дундах босоо шугам (x = 0) дээрх санамсаргүй цэгт", "Тайзны баруун ирмэгт", "Үргэлж тайзны төвд", "Тайзны хаа ч хамаагүй цэгт"],
          "А",
        ),
        open(
          18,
          "Од дүр тайзны зүүн хэсэгт (x = −200) гарч ирэх ёстой, харин y нь −150-аас 150-ийн хооронд санамсаргүй байх ёстой. Энэ үйлдлийг хийх нэг блокийг бүтэн бичнэ үү.",
          ["x = −200", "y-д pick random -150 to 150"],
          "go to x: -200 y: (pick random -150 to 150)",
        ),
        open(
          19,
          "Тоглоомын дүрэм: «Муур алимд хүрэхэд алим тайзны шинэ санамсаргүй байрлалд гарч ирнэ». Алим дүрд Бат, Сараа хоёр доорх скриптийг бичжээ. Аль скрипт нь дүрэмд тохирох вэ? Хоёр шалтгаанаар тайлбарлана уу.\n\n**Бат**\n\n```scratch\nwhen green flag clicked\nforever\n  if <touching Cat?> then\n    go to random position\n```\n\n**Сараа**\n\n```scratch\nwhen green flag clicked\nforever\n  go to random position\n  wait 1 seconds\n```",
          ["Батынхыг сонгосон", "2 шалтгаан (мэдрэх нөхцөл, зөвхөн хүрэхэд шилжих) зөв"],
          "Бат. touching Cat? нөхцөлөөр муур хүрсэн үед л шилждэг; Сараагийн алим муураас үл хамааран секунд бүр үсэрнэ.",
        ),
        open(
          20,
          "«Нохой яс цуглуулна» тоглоомын скриптийг бичнэ үү. Хоёр дүрийн скриптийг тус тусад нь бичнэ.\n\n- **Нохой:** баруун, зүүн сумаар тухайн тийшээ харж алхана (`next costume` ашиглаж, алхаж буй мэт харагдана).\n- **Яс:** нохойд хүрэх бүртээ x нь −200…200, y нь −150…150 хооронд санамсаргүй байрлал руу шилжинэ.",
          [
            "Нохой: forever + if key pressed, чиглэл + change x хоёр талд",
            "Нохой: next costume + wait",
            "Яс: forever + if touching Dog + go to x/y pick random",
          ],
          "Нохой: forever { if right arrow → point 90, change x 10, next costume, wait 0.1; if left arrow → point −90, change x −10, next costume, wait 0.1 }. Яс: forever { if touching Dog → go to x: (pick random -200 to 200) y: (pick random -150 to 150) }.",
        ),
      ],
    },
  },
};

export default grade4;
