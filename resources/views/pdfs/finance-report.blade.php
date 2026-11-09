<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Finance Report - {{ ucfirst($period) }}</title>
    <style>
        /* ── PAGE SETTINGS ── */
        @page {
            size: A4 portrait;
            margin: 12mm 12mm 16mm 12mm;
            @bottom-center {
                content: "Page " counter(page) " of " counter(pages);
                font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
                font-size: 7.5pt;
                color: #6b7280;
            }
        }

        /* ── BASE RESET ── */
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
            font-size: 9pt;
            line-height: 1.35;
            color: #111827;
            background: #ffffff;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
        }

        /* ── UTILITY COLORS ── */
        .text-positive { color: #15803d; }
        .text-negative { color: #b91c1c; }
        .text-muted { color: #6b7280; }

        /* ── TOP RULE ── */
        .top-rule {
            border: none;
            border-top: 1.5px solid #111827;
            margin: 0 0 12px 0;
        }

        /* ── HEADER ── */
        .header-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 12px;
        }

        .header-table td {
            vertical-align: top;
            padding: 0;
        }

        .hospital-name {
            font-size: 16pt;
            font-weight: 700;
            letter-spacing: -0.5px;
            color: #111827;
        }

        .hospital-subtitle {
            font-size: 7pt;
            letter-spacing: 1.2px;
            text-transform: uppercase;
            color: #6b7280;
            margin-top: 2px;
        }

        .report-meta {
            text-align: right;
        }

        .report-title {
            font-size: 12pt;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 1px;
            color: #111827;
        }

        .report-period {
            font-size: 8pt;
            color: #374151;
            margin-top: 2px;
            font-weight: 600;
        }

        .report-generated {
            font-size: 7pt;
            color: #6b7280;
            margin-top: 1px;
        }

        /* ── SECTION HEADING ── */
        .section-heading {
            font-size: 8pt;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 1px;
            color: #374151;
            margin: 18px 0 6px 0;
            padding-bottom: 4px;
            border-bottom: 1px solid #d1d5db;
        }

        /* ── KPI CARDS ── */
        .kpi-table {
            width: 100%;
            border-collapse: collapse;
            margin: 10px 0 16px 0;
            table-layout: fixed;
        }

        .kpi-table td {
            width: 33.333%;
            border: 1px solid #d1d5db;
            padding: 12px 10px;
            vertical-align: middle;
            text-align: center;
            background: #ffffff;
        }

        .kpi-table td + td {
            border-left: 1px solid #d1d5db;
        }

        .kpi-label {
            font-size: 7pt;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.8px;
            color: #6b7280;
            margin-bottom: 5px;
        }

        .kpi-value {
            font-size: 15pt;
            font-weight: 700;
            color: #111827;
        }

        /* ── REPORT DETAILS ── */
        .details-table {
            width: 100%;
            border-collapse: collapse;
            margin: 6px 0 14px 0;
        }

        .details-table td {
            width: 33.333%;
            padding: 5px 0;
            vertical-align: top;
        }

        .details-label {
            font-size: 7pt;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.6px;
            color: #6b7280;
            margin-bottom: 1px;
        }

        .details-value {
            font-size: 9pt;
            font-weight: 600;
            color: #111827;
        }

        /* ── DATA TABLES ── */
        .data-table {
            width: 100%;
            border-collapse: collapse;
            margin: 6px 0 14px 0;
            font-size: 8.5pt;
        }

        .data-table thead th {
            background: #f9fafb;
            color: #374151;
            font-size: 7pt;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            padding: 7px 8px;
            border-top: 1px solid #111827;
            border-bottom: 1px solid #111827;
            text-align: left;
        }

        .data-table tbody td {
            padding: 7px 8px;
            border-bottom: 1px solid #e5e7eb;
            vertical-align: middle;
            color: #111827;
        }

        .data-table tbody tr:nth-child(even) {
            background: #fafafa;
        }

        .data-table tbody tr:last-child td {
            border-bottom: 1px solid #111827;
        }

        .data-table .r {
            text-align: right;
        }

        .data-table .font-bold {
            font-weight: 700;
        }

        /* ── EMPTY STATE ── */
        .empty-state {
            text-align: center;
            padding: 16px 0;
            color: #6b7280;
            font-size: 8.5pt;
            border: 1px dashed #d1d5db;
            margin: 6px 0 14px 0;
            background: #fafafa;
        }

        /* ── FOOTER ── */
        .footer-rule {
            border: none;
            border-top: 1px solid #d1d5db;
            margin: 20px 0 8px 0;
        }

        .footer-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 7.5pt;
            color: #6b7280;
        }

        .footer-table td {
            vertical-align: top;
            padding: 0;
        }

        .footer-right {
            text-align: right;
        }

        /* ── PAGE BREAK SAFETY ── */
        .data-table {
            page-break-inside: auto;
        }

        .data-table tr {
            page-break-inside: avoid;
        }
    </style>
</head>
<body>

    <hr class="top-rule">

    {{-- HEADER --}}
    <table class="header-table">
        <tr>
            <td>
                <div class="hospital-name">Advanced HMS</div>
                <div class="hospital-subtitle">Hospital Management System</div>
            </td>
            <td class="report-meta">
                <div class="report-title">Finance Report</div>
                <div class="report-period">{{ ucfirst($period) }} Summary</div>
                <div class="report-generated">Generated on {{ now()->format('F j, Y') }}</div>
            </td>
        </tr>
    </table>

    {{-- KPI CARDS --}}
    <div class="section-heading">Financial Summary</div>
    <table class="kpi-table">
        <tr>
            <td>
                <div class="kpi-label">Total Revenue</div>
                <div class="kpi-value text-positive">{{ number_format($finance['totalRevenue'], 2) }} AFN</div>
            </td>
            <td>
                <div class="kpi-label">Total Expenses</div>
                <div class="kpi-value text-negative">{{ number_format($finance['totalExpenses'], 2) }} AFN</div>
            </td>
            <td>
                <div class="kpi-label">Net Profit / Loss</div>
                <div class="kpi-value {{ $finance['netProfit'] >= 0 ? 'text-positive' : 'text-negative' }}">
                    {{ number_format($finance['netProfit'], 2) }} AFN
                </div>
            </td>
        </tr>
    </table>

    {{-- REPORT DETAILS --}}
    <div class="section-heading">Report Details</div>
    <table class="details-table">
        <tr>
            <td>
                <div class="details-label">Generated At</div>
                <div class="details-value">{{ now()->format('F j, Y H:i') }}</div>
            </td>
            <td>
                <div class="details-label">Period</div>
                <div class="details-value">{{ ucfirst($period) }}</div>
            </td>
            <td>
                <div class="details-label">Date Range</div>
                <div class="details-value">{{ $start->format('Y-m-d') }} &ndash; {{ $end->format('Y-m-d') }}</div>
            </td>
        </tr>
    </table>

    {{-- PROFIT & LOSS --}}
    <div class="section-heading">Profit & Loss Breakdown</div>
    <table class="data-table">
        <thead>
            <tr>
                <th style="width: 60%;">Description</th>
                <th style="width: 40%;" class="r">Amount (AFN)</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td class="font-bold">Total Revenue</td>
                <td class="r font-bold text-positive">{{ number_format($finance['totalRevenue'], 2) }}</td>
            </tr>
            <tr>
                <td>Pharmacy Purchases</td>
                <td class="r">{{ number_format($finance['pharmacyPurchases'], 2) }}</td>
            </tr>
            <tr>
                <td>Operating Expenses</td>
                <td class="r">{{ number_format($finance['operatingExpenses'], 2) }}</td>
            </tr>
            <tr>
                <td class="font-bold">Total Expenses</td>
                <td class="r font-bold">{{ number_format($finance['totalExpenses'], 2) }}</td>
            </tr>
            <tr>
                <td>Gross Profit</td>
                <td class="r">{{ number_format($finance['grossProfit'], 2) }}</td>
            </tr>
            <tr>
                <td class="font-bold">Net Profit / Loss</td>
                <td class="r font-bold {{ $finance['netProfit'] >= 0 ? 'text-positive' : 'text-negative' }}">
                    {{ number_format($finance['netProfit'], 2) }}
                </td>
            </tr>
        </tbody>
    </table>

    {{-- OPERATING EXPENSE BREAKDOWN --}}
    <div class="section-heading">Operating Expense Breakdown</div>
    @if (collect($finance['expenseBreakdown'])->sum() > 0)
        <table class="data-table">
            <thead>
                <tr>
                    <th style="width: 60%;">Category</th>
                    <th style="width: 40%;" class="r">Amount (AFN)</th>
                </tr>
            </thead>
            <tbody>
                @foreach ($finance['expenseBreakdown'] as $category => $amount)
                    @if ($amount > 0)
                        <tr>
                            <td>{{ ucfirst($category) }}</td>
                            <td class="r font-bold">{{ number_format($amount, 2) }}</td>
                        </tr>
                    @endif
                @endforeach
            </tbody>
        </table>
    @else
        <div class="empty-state">No operating expenses recorded for this period.</div>
    @endif

    {{-- RECENT EXPENSES --}}
    <div class="section-heading">Recent Expenses</div>
    @if ($recentExpenses->isNotEmpty())
        <table class="data-table">
            <thead>
                <tr>
                    <th style="width: 28%;">Title</th>
                    <th style="width: 18%;">Category</th>
                    <th style="width: 14%;">Date</th>
                    <th style="width: 22%;">Recorded By</th>
                    <th style="width: 18%;" class="r">Amount (AFN)</th>
                </tr>
            </thead>
            <tbody>
                @foreach ($recentExpenses as $expense)
                    <tr>
                        <td>{{ $expense->title }}</td>
                        <td>{{ ucfirst($expense->category->value) }}</td>
                        <td>{{ $expense->spent_at->format('Y-m-d') }}</td>
                        <td>{{ $expense->user->name }}</td>
                        <td class="r font-bold">{{ number_format((float) $expense->amount, 2) }}</td>
                    </tr>
                @endforeach
            </tbody>
        </table>
    @else
        <div class="empty-state">No expenses recorded for this period.</div>
    @endif

    {{-- FOOTER --}}
    <hr class="footer-rule">
    <table class="footer-table">
        <tr>
            <td>
                Generated by Advanced HMS
            </td>
            <td class="footer-right">
                {{ now()->format('F j, Y H:i') }}
            </td>
        </tr>
    </table>

</body>
</html>
