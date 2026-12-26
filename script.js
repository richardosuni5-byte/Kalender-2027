const months = [
    "Januari", "Februari", "Maret", "April",
    "Mei", "Juni", "Juli", "Agustus",
    "September", "Oktober", "November", "Desember"
];

const pasaran = [
    "Legi", "Pahing", "Pon", "Wage", "Kliwon"
];

const bulanJawa = [
    "Sura", "Sapar", "Mulud", "Bakda Mulud",
    "Jumadilawal", "Jumadilakhir", "Rejeb",
    "Ruwah", "Pasa", "Sawal", "Sela", "Besar"
];

const libur = {
    "2027-01-01": "Tahun Baru Masehi",
    "2027-01-05": "Isra Mikraj",
    "2027-02-06": "Tahun Baru Imlek",
    "2027-03-08": "Hari Raya Nyepi",
    "2027-03-10": "Idulfitri",
    "2027-03-11": "Idulfitri",
    "2027-03-26": "Wafat Yesus Kristus",
    "2027-03-28": "Paskah",
    "2027-05-01": "Hari Buruh",
    "2027-05-06": "Kenaikan Yesus Kristus",
    "2027-05-17": "Iduladha",
    "2027-05-20": "Waisak",
    "2027-06-01": "Hari Lahir Pancasila",
    "2027-06-06": "Tahun Baru Islam",
    "2027-08-15": "Maulid Nabi Muhammad",
    "2027-08-17": "Hari Kemerdekaan RI",
    "2027-12-25": "Hari Natal",
    "2027-12-26": "Isra Mikraj"
};

const cuti = {
    "2027-02-05": "Cuti Bersama Imlek",
    "2027-03-09": "Cuti Bersama Idulfitri",
    "2027-03-12": "Cuti Bersama Idulfitri",
    "2027-03-15": "Cuti Bersama Idulfitri",
    "2027-03-25": "Cuti Bersama Paskah",
    "2027-05-18": "Cuti Bersama Iduladha",
    "2027-05-19": "Cuti Bersama Waisak",
    "2027-12-24": "Cuti Bersama Natal"
};

let month = 0;
const year = 2027;

const awal = Date.UTC(2027, 0, 1);
const satuHari = 86400000;

// Acuan kalender Jawa: 1 Januari 2027
// adalah Jumat Pon, 22 Rejeb 1960.
const formatter = new Intl.DateTimeFormat(
    "en-u-ca-islamic-civil",
    {
        day: "numeric",
        month: "numeric",
        year: "numeric",
        timeZone: "UTC"
    }
);

function getParts(time) {
    const parts = formatter.formatToParts(new Date(time));
    const result = {};

    parts.forEach(p => {
        if (p.type !== "literal") {
            result[p.type] = Number(p.value);
        }
    });

    return result;
}

// Sesuaikan kalender lunar dengan acuan Jawa.
let offset = 0;

for (let i = -3; i <= 3; i++) {
    const p = getParts(awal + i * satuHari);
    if (p.year === 1448 && p.month === 7 && p.day === 22) {
        offset = i;
        break;
    }
}

function tanggalJawa(dayIndex) {
    const p = getParts(
        awal + (dayIndex + offset) * satuHari
    );

    const tahunJawa = p.year + 512;
    const namaPasaran = pasaran[(dayIndex + 2) % 5];

    return {
        tanggal: p.day + " " + bulanJawa[p.month - 1],
        pasaran: namaPasaran,
        tahun: tahunJawa
    };
}

function formatDate(m, d) {
    return year + "-" +
        String(m + 1).padStart(2, "0") + "-" +
        String(d).padStart(2, "0");
}

function renderCalendar() {
    document.getElementById("monthYear").textContent =
        months[month] + " " + year;

    const dates = document.getElementById("dates");
    const holidays = document.getElementById("holidays");

    dates.innerHTML = "";
    holidays.innerHTML = "";

    const firstDay = new Date(
        Date.UTC(year, month, 1)
    ).getUTCDay();

    const totalDays = new Date(
        Date.UTC(year, month + 1, 0)
    ).getUTCDate();

    for (let i = 0; i < firstDay; i++) {
        dates.innerHTML += "<div></div>";
    }

    for (let day = 1; day <= totalDays; day++) {
        const time = Date.UTC(year, month, day);
        const date = new Date(time);
        const index = Math.round((time - awal) / satuHari);

        const key = formatDate(month, day);
        const jawa = tanggalJawa(index);
        const sunday = date.getUTCDay() === 0;

        let className = "date";

        if (sunday) className += " red";
        if (libur[key]) className += " national";
        if (cuti[key]) className += " cuti";

        const now = new Date();

        if (
            now.getFullYear() === year &&
            now.getMonth() === month &&
            now.getDate() === day
        ) {
            className += " today";
        }

        dates.innerHTML += `
            <div class="${className}"
                 title="${libur[key] || cuti[key] || jawa.pasaran}">
                <div class="number">${day}</div>
                <div class="jawa">
                    ${jawa.tanggal}<br>
                    ${jawa.pasaran}
                </div>
            </div>
        `;

        if (libur[key]) {
            holidays.innerHTML += `
                <div style="color:red">
                    ${day} ${months[month]} — ${libur[key]}
                </div>
            `;
        }

        if (cuti[key]) {
            holidays.innerHTML += `
                <div style="color:#c16b00">
                    ${day} ${months[month]} — ${cuti[key]}
                </div>
            `;
        }
    }

    if (!holidays.innerHTML) {
        holidays.innerHTML = "Tidak ada libur nasional bulan ini.";
    }

    document.getElementById("prev").disabled = month === 0;
    document.getElementById("next").disabled = month === 11;
}

function prevMonth() {
    if (month > 0) {
        month--;
        renderCalendar();
    }
}

function nextMonth() {
    if (month < 11) {
        month++;
        renderCalendar();
    }
}

renderCalendar();