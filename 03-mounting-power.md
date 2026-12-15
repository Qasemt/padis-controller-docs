---
title: "3. نصب فیزیکی و تغذیه"
---

# 3. نصب فیزیکی و تغذیه

این فصل شرح می‌دهد که برد را کجا نصب کنید و تغذیه‌ی آن را چطور وصل کنید. این راهنما برای **برد A** است.

<div class="callout warning" markdown="1">
**هشدار:** قبل از هر کار روی برد، تغذیه را قطع کنید.
</div>

---

## 1. نمای برد A

<!-- TODO: board photo (assets/screenshots/ch03/board_a_photo.webp) waits for management approval to publish -->

<figure>
{% include diagrams/board_a_terminals.svg %}
<figcaption>ترمینال‌های برد A. چپ: رله‌ها و درگاه‌های ارتباطی. راست: تغذیه، خروجی‌ها، ورودی‌ها و ریدرها.</figcaption>
</figure>

| بخش | ترمینال‌ها | فصل |
| --- | ---------- | --- |
| تغذیه (POWER IN) | `+12v`، `Gnd` | همین فصل |
| رله‌ها (RELAY 1 تا 6) | `NC`، `COM`، `NO` برای هر رله | [4. سیم‌کشی](04-wiring.md) |
| ورودی‌ها (GPIO) | `Gpio1` تا `Gpio6` و `Gnd` | [4. سیم‌کشی](04-wiring.md) |
| خروجی‌ها | `Out Io1`، `Out Io2` | [4. سیم‌کشی](04-wiring.md) |
| ریدرها (WIEGAND 1 تا 4) | `12v`، `Led`، `Buzer`، `D0`، `D1`، `Gnd` | [4. سیم‌کشی](04-wiring.md) |
| شبکه | `LAN` | [5. اولین روشن شدن](05-first-boot.md) |
| ارتباطات | `RS485`، `OSDP`، `CAN`، `USB` | [4. سیم‌کشی](04-wiring.md) |
| دکمه‌ها | `BURN`، `MIC RST`، `IP RST` | `IP RST`: فصل ۵ |
| DIP switch | 6 کلید | <!-- TODO: confirm the DIP switch function (slave address?) --> |

<div class="callout warning" markdown="1">
**هشدار:** دکمه‌های `BURN` و `MIC RST` برای کارخانه و پشتیبانی هستند. آن‌ها را فشار ندهید. <!-- TODO: confirm what BURN and MIC RST do -->
</div>

---

## 2. انتخاب محل نصب

1. برد را در **سمت امن** درب نصب کنید (داخل ناحیه‌ی کنترل‌شده)، نه بیرون.
2. برد را داخل یک جعبه‌ی قفل‌دار نصب کنید.
3. جایی را انتخاب کنید که خشک باشد و تهویه داشته باشد.
4. برد را نزدیک یک پورت شبکه و یک پریز برق نصب کنید.
5. فاصله‌ی برد تا درب‌ها را اندازه بگیرید. طول کابل ریدر را کوتاه نگه دارید. <!-- TODO: add the maximum Wiegand cable length for this board -->

---

## 3. نصب برد

<figure>
<img src="assets/illustrations/ch03_mounting.webp" alt="نصاب تابلوی برد را کنار گیت‌ها روی دیوار تراز می‌کند" width="100%">
<figcaption>تابلوی برد کنار گیت‌ها. کابل‌ها از داکت کف به گیت‌ها می‌روند.</figcaption>
</figure>

1. جعبه را روی دیوار نصب کنید.
2. برد را داخل جعبه با پیچ و اسپیسر ببندید. پشت برد نباید به فلز بچسبد.
3. کابل‌ها را از سوراخ‌های جعبه عبور دهید. برای هر گروه کابل از گلند یا بست استفاده کنید.
4. کابل‌های برق قدرت را از کابل ریدر و شبکه جدا عبور دهید.

---

## 4. اتصال تغذیه

<!-- TODO: power terminal photo (assets/screenshots/ch03/power_in.webp) waits for management approval to publish -->

1. منبع تغذیه‌ی **12 ولت DC** آماده کنید. <!-- TODO: confirm the board current draw and recommended power supply rating -->
2. خروجی منبع را با مولتی‌متر اندازه بگیرید. ولتاژ باید حدود 12 ولت باشد.
3. منبع را خاموش کنید.
4. سیم مثبت منبع را به `+12v` وصل کنید.
5. سیم منفی منبع را به `Gnd` وصل کنید.
6. قطبیت را دوباره بررسی کنید.

<div class="callout danger" markdown="1">
**خطر:** قطبیت را برعکس وصل نکنید. اتصال برعکس ممکن است برد را خراب کند.
</div>

<div class="callout note" markdown="1">
**نکته:** برای قفل‌ها و آژیرها یک منبع تغذیه‌ی جدا استفاده کنید. جریان لحظه‌ای قفل، ولتاژ برد را پایین می‌آورد و ممکن است برد را ری‌ست کند. <!-- TODO: confirm battery backup / UPS recommendation -->
</div>

---

## 5. اتصال شبکه

1. کابل شبکه را به پورت `LAN` برد وصل کنید.
2. سر دیگر کابل را به سوئیچ شبکه وصل کنید.
3. هنوز برد را روشن نکنید. اول سیم‌کشی فصل ۴ را کامل کنید.

---

[بازگشت به فهرست](index.md)
