<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Prescription {{ $prescription->id }}</title>
    <style>
        @page {
            size: A4;
            margin: 16mm 18mm;
        }

        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
            font-size: 10.5pt;
            line-height: 1.55;
            color: #000;
            background: #fff;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
        }

        /* ── HEADER ── */
        .header {
            display: flex;
            align-items: flex-end;
            justify-content: space-between;
            border-bottom: 2px solid #000;
            padding-bottom: 12px;
            margin-bottom: 20px;
        }

        .clinic-name {
            font-size: 18pt;
            font-weight: 800;
            letter-spacing: -0.5px;
            line-height: 1;
        }

        .clinic-sub {
            font-size: 8.5pt;
            color: #444;
            margin-top: 3px;
            letter-spacing: 0.3px;
        }

        .doc-label {
            text-align: right;
        }

        .doc-label .title {
            font-size: 9pt;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 2px;
            border: 1.5px solid #000;
            padding: 3px 10px;
            display: inline-block;
        }

        .doc-label .ref {
            font-size: 8pt;
            color: #555;
            margin-top: 5px;
        }

        /* ── PATIENT INFO ── */
        .patient-section {
            border: 1px solid #000;
            padding: 12px 14px;
            margin-bottom: 18px;
        }

        .section-label {
            font-size: 7.5pt;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 1.5px;
            color: #333;
            border-bottom: 1px solid #ccc;
            padding-bottom: 5px;
            margin-bottom: 10px;
        }

        .patient-grid {
            display: flex;
            gap: 0;
        }

        .patient-col {
            flex: 1;
        }

        .field-label {
            font-size: 7.5pt;
            text-transform: uppercase;
            letter-spacing: 0.8px;
            color: #555;
        }

        .field-value {
            font-size: 10.5pt;
            font-weight: 600;
            color: #000;
            margin-top: 1px;
        }

        .patient-col + .patient-col {
            border-left: 1px solid #ddd;
            padding-left: 16px;
            margin-left: 16px;
        }

        /* ── GUIDANCE ── */
        .guidance-section {
            border-left: 3px solid #000;
            padding: 10px 14px;
            margin-bottom: 18px;
            background: #f9f9f9;
        }

        .guidance-section .section-label {
            border-bottom: none;
            padding-bottom: 0;
            margin-bottom: 4px;
        }

        .guidance-text {
            font-size: 10pt;
            color: #111;
        }

        /* ── MEDICINES TABLE ── */
        .section-heading {
            font-size: 8pt;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 1.5px;
            color: #000;
            margin-bottom: 6px;
        }

        .medicines-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 24px;
            font-size: 9.5pt;
        }

        .medicines-table thead tr {
            border-top: 2px solid #000;
            border-bottom: 1px solid #000;
        }

        .medicines-table thead th {
            font-size: 7.5pt;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.8px;
            padding: 7px 8px;
            text-align: left;
            color: #000;
        }

        .medicines-table thead th.r {
            text-align: right;
        }

        .medicines-table tbody td {
            padding: 9px 8px;
            border-bottom: 1px solid #e5e5e5;
            vertical-align: top;
            color: #000;
        }

        .medicines-table tbody tr:last-child td {
            border-bottom: 1px solid #000;
        }

        .med-name {
            font-weight: 700;
            font-size: 10pt;
        }

        .med-note {
            font-size: 8pt;
            color: #444;
            margin-top: 2px;
        }

        .r {
            text-align: right;
        }

        /* ── FOOTER AREA ── */
        .summary-row {
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
            margin-top: 8px;
            padding-top: 16px;
            border-top: 1px dashed #aaa;
        }

        .signature-block {
            width: 160px;
            text-align: center;
        }

        .sig-line {
            border-bottom: 1px solid #000;
            height: 38px;
            margin-bottom: 5px;
        }

        .sig-text {
            font-size: 8pt;
            color: #444;
        }

        .totals-block {
            text-align: right;
        }

        .total-line {
            font-size: 9.5pt;
            color: #333;
            margin-bottom: 3px;
        }

        .total-line span {
            display: inline-block;
            min-width: 90px;
            text-align: right;
            padding-left: 20px;
            font-weight: 600;
            color: #000;
        }

        .grand-line {
            font-size: 13pt;
            font-weight: 800;
            color: #000;
            margin-top: 6px;
            padding-top: 6px;
            border-top: 2px solid #000;
        }

        .grand-line span {
            display: inline-block;
            min-width: 90px;
            text-align: right;
            padding-left: 20px;
        }

        .paid-stamp {
            display: inline-block;
            margin-top: 8px;
            border: 2px solid #000;
            padding: 3px 12px;
            font-size: 8pt;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 1px;
        }

        /* ── PAGE FOOTER ── */
        .page-footer {
            margin-top: 32px;
            border-top: 1px solid #ccc;
            padding-top: 10px;
            text-align: center;
            font-size: 7.5pt;
            color: #666;
        }
    </style>
</head>
<body>

    {{-- HEADER --}}
    <div class="header">
        <div>
            <div class="clinic-name">Advanced HMS</div>
            <div class="clinic-sub">Hospital Management System</div>
        </div>
        <div class="doc-label">
            <div class="title">Medical Prescription</div>
            <div class="ref">{{ $invoice->invoice_number }}</div>
        </div>
    </div>

    {{-- PATIENT INFO --}}
    <div class="patient-section">
        <div class="section-label">Patient Information</div>
        <div class="patient-grid">
            <div class="patient-col">
                <div class="field-label">Full Name</div>
                <div class="field-value">{{ $prescription->visit->patient->full_name }}</div>
            </div>
            <div class="patient-col">
                <div class="field-label">Prescribed By</div>
                <div class="field-value">Dr. {{ $prescription->doctor->name }}</div>
            </div>
            <div class="patient-col">
                <div class="field-label">Date</div>
                <div class="field-value">{{ $prescription->created_at->format('d M Y') }}</div>
            </div>
        </div>
    </div>

    {{-- PATIENT GUIDANCE --}}
    @if ($prescription->patient_guidance)
        <div class="guidance-section">
            <div class="section-label">Patient Guidance</div>
            <div class="guidance-text">{{ $prescription->patient_guidance }}</div>
        </div>
    @endif

    {{-- MEDICINES TABLE --}}
    <div class="section-heading">Prescribed Medicines</div>

    <table class="medicines-table">
        <thead>
            <tr>
                <th style="width: 42%;">Medicine</th>
                <th style="width: 18%;">Dosage</th>
                <th style="width: 18%;">Duration</th>
                <th style="width: 12%;" class="r">Qty</th>
                <th style="width: 10%;" class="r">Total</th>
            </tr>
        </thead>
        <tbody>
            @foreach ($items as $item)
                <tr>
                    <td>
                        <div class="med-name">{{ $item->medicine->name }}</div>
                        @if ($item->instructions)
                            <div class="med-note">{{ $item->instructions }}</div>
                        @endif
                    </td>
                    <td>{{ $item->dosage }}</td>
                    <td>{{ $item->duration }}</td>
                    <td class="r">{{ number_format((float) $item->quantity, 0) }} {{ $item->medicine->unit }}</td>
                    <td class="r">{{ number_format((float) $item->line_total, 2) }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>

    {{-- SUMMARY --}}
    <div class="summary-row">
        <div class="signature-block">
            <div class="sig-line"></div>
            <div class="sig-text">Doctor's Signature</div>
        </div>

        <div class="totals-block">
            <div class="total-line">
                Total Amount: <span>{{ number_format((float) $total, 2) }} AFN</span>
            </div>
            <div class="grand-line">
                Paid: <span>{{ number_format((float) $invoice->paid_amount, 2) }} AFN</span>
            </div>
            <div>
                <span class="paid-stamp">PAID &mdash; {{ $invoice->invoice_number }}</span>
            </div>
        </div>
    </div>

    {{-- PAGE FOOTER --}}
    <div class="page-footer">
        This prescription was generated by Advanced HMS.
        Please follow the doctor's instructions carefully.
    </div>

</body>
</html>
