const interestRates = {
  1: 13,
  2: 26,
  3: 40,
  4: 45,
  5: 70,
  6: 87,
  7: 102,
};

const insuranceRate = 2.5;
const adminRate = 2;

const form = document.getElementById("installmentForm");
const resultContainer = document.getElementById("result");
const downloadPdfButton = document.getElementById("downloadPdf");
const pdfTemplate = document.getElementById("pdfTemplate");

let latestCalculation = null;

function formatCurrency(value) {
  return new Intl.NumberFormat("ar-EG", {
    style: "currency",
    currency: "EGP",
    maximumFractionDigits: 2,
  }).format(value);
}

function sanitizeNumber(value) {
  const numericValue = Number(value);
  return Number.isFinite(numericValue) ? numericValue : 0;
}

function renderResult(data) {
  resultContainer.classList.remove("empty");
  resultContainer.innerHTML = `
    <div class="summary-box">
      <h3>القسط الشهري</h3>
      <p class="monthly-value">${formatCurrency(data.monthlyInstallment)}</p>
      <p class="monthly-note">على ${data.months} شهر بنسبة فائدة ${data.interestRate}%</p>
    </div>

    <div class="details-box">
      <h3>تفاصيل التمويل</h3>
      <div class="result-list">
        <div class="result-item">
          <span class="label">اسم العميل</span>
          <span class="value">${data.clientName}</span>
        </div>
        <div class="result-item">
          <span class="label">رقم التليفون</span>
          <span class="value">${data.clientPhone}</span>
        </div>
        <div class="result-item">
          <span class="label">سعر السيارة</span>
          <span class="value">${formatCurrency(data.carPrice)}</span>
        </div>
        <div class="result-item">
          <span class="label">المقدم المدفوع</span>
          <span class="value">${formatCurrency(data.downPayment)}</span>
        </div>
        <div class="result-item">
          <span class="label">المبلغ المتبقي للتمويل</span>
          <span class="value">${formatCurrency(data.remainingAmount)}</span>
        </div>
        <div class="result-item">
          <span class="label">قيمة الفائدة</span>
          <span class="value">${formatCurrency(data.interestValue)}</span>
        </div>
        <div class="result-item">
          <span class="label">التأمين الإجباري 2.5%</span>
          <span class="value">${formatCurrency(data.insuranceValue)}</span>
        </div>
        <div class="result-item">
          <span class="label">المصاريف الإدارية 2%</span>
          <span class="value">${formatCurrency(data.adminFees)}</span>
        </div>
        <div class="result-item">
          <span class="label">ضريبة فرق الكاش من القسط</span>
          <span class="value">${formatCurrency(data.cashDifferenceTax)}</span>
        </div>
        <div class="result-item">
          <span class="label">إجمالي المطلوب دفعه مقدمًا</span>
          <span class="value">${formatCurrency(data.totalUpfrontPayment)}</span>
        </div>
        <div class="result-item">
          <span class="label">إجمالي التمويل بعد إضافة الفائدة</span>
          <span class="value">${formatCurrency(data.totalFinancedAmount)}</span>
        </div>
        <div class="result-item">
          <span class="label">نوع السيارة</span>
          <span class="value">${data.carType || "غير محدد"}</span>
        </div>
      </div>
    </div>

    <p class="formula">
     
    </p>
    <p class="formula">
      التأمين الإجباري + المصاريف الإدارية + ضريبة فرق الكاش يتم إضافتهم على المقدم المدفوع
    </p>
  `;
}

function renderPdfTemplate(data) {
  pdfTemplate.innerHTML = `
    <div class="pdf-header">
      <h2>تقرير حساب قسط السيارة</h2>
      <p></p>
    </div>

    <div class="pdf-grid">
      <div class="pdf-panel">
        <h3>بيانات العميل</h3>
        <div class="pdf-list">
          <div class="pdf-row">
            <strong>اسم العميل</strong>
            <span>${data.clientName}</span>
          </div>
          <div class="pdf-row">
            <strong>رقم التليفون</strong>
            <span>${data.clientPhone}</span>
          </div>
          <div class="pdf-row">
            <strong>نوع السيارة</strong>
            <span>${data.carType || "غير محدد"}</span>
          </div>
        </div>
      </div>

      <div class="pdf-panel">
        <h3>القسط الشهري</h3>
        <div class="pdf-hero">
          قيمة القسط
          <span class="big">${formatCurrency(data.monthlyInstallment)}</span>
          <div>لمدة ${data.months} شهر بنسبة فائدة ${data.interestRate}%</div>
        </div>
      </div>

      <div class="pdf-panel full">
        <h3>تفاصيل الحساب</h3>
        <div class="pdf-list">
          <div class="pdf-row">
            <strong>سعر السيارة</strong>
            <span>${formatCurrency(data.carPrice)}</span>
          </div>
          <div class="pdf-row">
            <strong>المقدم المدفوع</strong>
            <span>${formatCurrency(data.downPayment)}</span>
          </div>
          <div class="pdf-row">
            <strong>المبلغ المتبقي للتمويل</strong>
            <span>${formatCurrency(data.remainingAmount)}</span>
          </div>
          <div class="pdf-row">
            <strong>قيمة الفائدة</strong>
            <span>${formatCurrency(data.interestValue)}</span>
          </div>
          <div class="pdf-row">
            <strong>التأمين الإجباري 2.5%</strong>
            <span>${formatCurrency(data.insuranceValue)}</span>
          </div>
          <div class="pdf-row">
            <strong>المصاريف الإدارية 2%</strong>
            <span>${formatCurrency(data.adminFees)}</span>
          </div>
          <div class="pdf-row">
            <strong>ضريبة فرق الكاش</strong>
            <span>${formatCurrency(data.cashDifferenceTax)}</span>
          </div>
          <div class="pdf-row">
            <strong>إجمالي المطلوب دفعه مقدمًا</strong>
            <span>${formatCurrency(data.totalUpfrontPayment)}</span>
          </div>
          <div class="pdf-row">
            <strong>إجمالي التمويل بعد إضافة الفائدة</strong>
            <span>${formatCurrency(data.totalFinancedAmount)}</span>
          </div>
        </div>
        <div class="pdf-note">
          المعادلة المستخدمة: (المبلغ المتبقي + الفائدة) ÷ عدد الشهور
          <br>
          التأمين الإجباري والمصاريف الإدارية وضريبة فرق الكاش يتم إضافتهم على المقدم المدفوع.
        </div>
      </div>
    </div>
  `;
}

async function buildPdf(data) {
  renderPdfTemplate(data);
  const { jsPDF } = window.jspdf;
  const canvas = await window.html2canvas(pdfTemplate, {
    scale: 2,
    useCORS: true,
    backgroundColor: "#fffdf8",
  });
  const imageData = canvas.toDataURL("image/png");
  const doc = new jsPDF("p", "pt", "a4");
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const imgWidth = pageWidth - 40;
  const imgHeight = (canvas.height * imgWidth) / canvas.width;
  const y = Math.max(20, (pageHeight - imgHeight) / 2);

  doc.addImage(imageData, "PNG", 20, y, imgWidth, imgHeight);
  doc.save("تقرير-حساب-القسط.pdf");
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const carPrice = sanitizeNumber(document.getElementById("carPrice").value);
  const downPayment = sanitizeNumber(document.getElementById("downPayment").value);
  const years = sanitizeNumber(document.getElementById("years").value);
  const clientName = document.getElementById("clientName").value.trim();
  const clientPhone = document.getElementById("clientPhone").value.trim();
  const carType = document.getElementById("carType").value.trim();
  const cashDifferenceTax = sanitizeNumber(document.getElementById("cashDifferenceTax").value);

  if (!clientName || !clientPhone || !carPrice || years === 0) {
    window.alert("من فضلك أدخل اسم العميل ورقم التليفون وسعر السيارة واختر مدة التقسيط.");
    return;
  }

  if (downPayment > carPrice) {
    window.alert("المقدم لا يمكن أن يكون أكبر من سعر السيارة.");
    return;
  }

  if (!Object.prototype.hasOwnProperty.call(interestRates, years)) {
    window.alert("مدة التقسيط المختارة غير مدعومة في هذه الحاسبة.");
    return;
  }

  const remainingAmount = carPrice - downPayment;
  const interestRate = interestRates[years];
  const interestValue = remainingAmount * (interestRate / 100);
  const insuranceValue = carPrice * (insuranceRate / 100);
  const adminFees = remainingAmount * (adminRate / 100);
  const totalUpfrontPayment = downPayment + insuranceValue + adminFees + cashDifferenceTax;
  const totalFinancedAmount = remainingAmount + interestValue;
  const months = years * 12;
  const monthlyInstallment = totalFinancedAmount / months;

  latestCalculation = {
    clientName,
    clientPhone,
    carPrice,
    downPayment,
    remainingAmount,
    years,
    months,
    interestRate,
    interestValue,
    insuranceValue,
    adminFees,
    cashDifferenceTax,
    totalUpfrontPayment,
    totalFinancedAmount,
    monthlyInstallment,
    carType,
  };

  renderResult(latestCalculation);
  downloadPdfButton.disabled = false;
});

downloadPdfButton.addEventListener("click", async () => {
  if (!latestCalculation) {
    return;
  }

  try {
    downloadPdfButton.disabled = true;
    downloadPdfButton.textContent = "جارٍ تجهيز PDF...";
    await buildPdf(latestCalculation);
  } catch (error) {
    window.alert("حدثت مشكلة أثناء إنشاء ملف PDF. تأكد من الاتصال بالإنترنت ثم حاول مرة أخرى.");
  } finally {
    downloadPdfButton.disabled = false;
    downloadPdfButton.textContent = "حفظ PDF";
  }
});
