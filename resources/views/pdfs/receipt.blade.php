<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Receipt {{ $invoice->invoice_number }}</title>
    <style>
        @page { margin: 0; size: 80mm auto; }

        * { margin: 0; padding: 0; box-sizing: border-box; }

        body {
            font-family: 'Courier New', Courier, monospace;
            font-size: 8.5pt;
            line-height: 1.55;
            color: #000;
            background: #fff;
            width: 72mm;
            padding: 4mm 5mm;
        }

        /* ── Header ── */
        .clinic-name {
            text-align: center;
            font-size: 14pt;
            font-weight: 900;
            letter-spacing: 2px;
            text-transform: uppercase;
        }
        .receipt-title {
            text-align: center;
            font-size: 7.5pt;
            letter-spacing: 1px;
            text-transform: uppercase;
            margin-bottom: 3mm;
        }

        /* ── Separators ── */
        .line-solid  { border-top: 1.5pt solid #000; margin: 2.5mm 0; }
        .line-dashed { border-top: 1pt dashed  #000; margin: 2mm 0; }

        /* ── Two-column info rows (table-based, dompdf safe) ── */
        .info-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 8pt;
            margin-bottom: 1mm;
        }
        .info-table td { padding: 0.8mm 0; vertical-align: top; }
        .info-table .lbl { width: 22mm; color: #000; white-space: nowrap; }
        .info-table .val { font-weight: 700; }

        /* ── Section heading ── */
        .section-heading {
            font-size: 7.5pt;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin: 1.5mm 0 1mm;
        }

        /* ── Items table ── */
        .items-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 8pt;
        }
        .items-table td { padding: 1mm 0; vertical-align: top; }
        .items-table .desc-cell { width: 70%; }
        .items-table .price-cell { width: 30%; text-align: right; font-weight: 700; }
        .item-qty { font-size: 7pt; }

        /* ── Totals table ── */
        .totals-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 8pt;
        }
        .totals-table td { padding: 0.8mm 0; }
        .totals-table .t-lbl { }
        .totals-table .t-val { text-align: right; font-weight: 700; }

        /* ── Grand total ── */
        .grand-total-table {
            width: 100%;
            border-collapse: collapse;
            border-top: 1.5pt solid #000;
            margin-top: 1.5mm;
            padding-top: 1.5mm;
            font-size: 11pt;
            font-weight: 900;
        }
        .grand-total-table td { padding-top: 1.5mm; }
        .grand-total-table .g-val { text-align: right; }

        /* ── Paid stamp ── */
        .paid-stamp {
            text-align: center;
            border: 2pt solid #000;
            font-size: 13pt;
            font-weight: 900;
            letter-spacing: 5px;
            padding: 2mm 0;
            margin: 3mm 0 2mm;
        }

        /* ── Reference ── */
        .ref-line {
            text-align: center;
            font-size: 6.5pt;
            letter-spacing: 1px;
            word-break: break-all;
        }

        /* ── Footer ── */
        .footer {
            text-align: center;
            font-size: 7pt;
            line-height: 1.6;
            margin-top: 2mm;
        }
    </style>
</head>
<body>

    <div class="clinic-name">Advanced HMS</div>
    <div class="receipt-title">Payment Receipt</div>

    <div class="line-solid"></div>

    <table class="info-table">
        <tr>
            <td class="lbl">Receipt No.</td>
            <td class="val">{{ $invoice->invoice_number }}</td>
        </tr>
        <tr>
            <td class="lbl">Date</td>
            <td class="val">{{ $invoice->paid_at?->format('Y-m-d H:i') ?? now()->format('Y-m-d H:i') }}</td>
        </tr>
        <tr>
            <td class="lbl">Patient</td>
            <td class="val">{{ $invoice->patient->full_name }}</td>
        </tr>
        @if ($invoice->visit?->doctor)
        <tr>
            <td class="lbl">Doctor</td>
            <td class="val">{{ $invoice->visit->doctor->name }}</td>
        </tr>
        @endif
        <tr>
            <td class="lbl">Status</td>
            <td class="val">{{ strtoupper($invoice->status) }}</td>
        </tr>
    </table>

    <div class="line-dashed"></div>
    <div class="section-heading">Services / Items</div>

    <table class="items-table">
        @foreach ($invoice->items as $item)
        <tr>
            <td class="desc-cell">
                {{ $item->description }}
                <div class="item-qty">{{ number_format((float) $item->quantity, 0) }} x {{ number_format((float) $item->unit_price, 2) }}</div>
            </td>
            <td class="price-cell">{{ number_format((float) $item->total_price, 2) }}</td>
        </tr>
        @endforeach
    </table>

    <div class="line-dashed"></div>

    <table class="totals-table">
        @if ((float) $invoice->total_amount !== (float) $invoice->paid_amount)
        <tr>
            <td class="t-lbl">Subtotal</td>
            <td class="t-val">{{ number_format((float) $invoice->total_amount, 2) }}</td>
        </tr>
        @endif
        @if ((float) $invoice->total_amount - (float) $invoice->paid_amount > 0)
        <tr>
            <td class="t-lbl">Balance Due</td>
            <td class="t-val">{{ number_format((float) ($invoice->total_amount - $invoice->paid_amount), 2) }}</td>
        </tr>
        @endif
        <tr>
            <td class="t-lbl">Paid Amount</td>
            <td class="t-val">{{ number_format((float) $invoice->paid_amount, 2) }}</td>
        </tr>
    </table>

    <table class="grand-total-table">
        <tr>
            <td>TOTAL PAID</td>
            <td class="g-val">{{ number_format((float) $invoice->paid_amount, 2) }}</td>
        </tr>
    </table>

    <div class="paid-stamp">PAID</div>

    <div class="line-dashed"></div>

    <div class="ref-line">{{ $invoice->invoice_number }}</div>

    <div class="footer">
        Thank you for choosing Advanced HMS<br>
        Get well soon!
    </div>

</body>
</html>
