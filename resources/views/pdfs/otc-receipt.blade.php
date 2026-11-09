<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Receipt {{ $sale->sale_number }}</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            width: 3in;
            font-family: 'Courier New', Courier, monospace;
            font-size: 8.5pt;
            line-height: 1.5;
            color: #000;
            background: #fff;
            padding: 0.15in 0.18in;
        }
        .clinic-name {
            text-align: center;
            font-size: 13pt;
            font-weight: 700;
            letter-spacing: 1px;
            text-transform: uppercase;
            margin-bottom: 2px;
        }
        .clinic-sub {
            text-align: center;
            font-size: 7.5pt;
            letter-spacing: 0.5px;
            margin-bottom: 0.1in;
        }
        .separator-solid {
            border-top: 1.5px solid #000;
            margin: 0.07in 0;
        }
        .separator-dashed {
            border-top: 1px dashed #000;
            margin: 0.07in 0;
        }
        .row {
            display: flex;
            justify-content: space-between;
            font-size: 8pt;
            margin-bottom: 3px;
        }
        .row .lbl {
            color: #000;
        }
        .row .val {
            font-weight: 700;
            text-align: right;
        }
        .section-title {
            font-size: 7.5pt;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin: 0.08in 0 0.05in;
        }
        .item-row {
            display: flex;
            justify-content: space-between;
            font-size: 8pt;
            margin-bottom: 4px;
        }
        .item-desc {
            flex: 1;
            padding-right: 6px;
        }
        .item-desc .item-qty {
            font-size: 7pt;
            color: #444;
        }
        .item-price {
            font-weight: 700;
            white-space: nowrap;
        }
        .grand-total {
            display: flex;
            justify-content: space-between;
            font-size: 11pt;
            font-weight: 700;
            margin-top: 0.08in;
            padding-top: 0.06in;
            border-top: 1.5px solid #000;
        }
        .paid-box {
            text-align: center;
            border: 2px solid #000;
            padding: 0.05in 0;
            font-size: 14pt;
            font-weight: 900;
            letter-spacing: 4px;
            text-transform: uppercase;
            margin: 0.1in 0 0.08in;
        }
        .ref-line {
            text-align: center;
            font-size: 7pt;
            letter-spacing: 1.5px;
            margin-bottom: 0.08in;
            word-break: break-all;
        }
        .footer {
            text-align: center;
            font-size: 7pt;
            line-height: 1.6;
            margin-top: 0.06in;
        }
    </style>
</head>
<body>

    <div class="clinic-name">Advanced HMS</div>
    <div class="clinic-sub">PHARMACY RECEIPT</div>

    <div class="separator-solid"></div>

    <div class="row">
        <span class="lbl">Receipt No.</span>
        <span class="val">{{ $sale->sale_number }}</span>
    </div>
    <div class="row">
        <span class="lbl">Date</span>
        <span class="val">{{ $sale->paid_at?->format('Y-m-d H:i') ?? now()->format('Y-m-d H:i') }}</span>
    </div>
    <div class="row">
        <span class="lbl">Customer</span>
        <span class="val">{{ $sale->customer_name }}</span>
    </div>

    <div class="separator-dashed"></div>

    <div class="section-title">Items</div>

    @foreach ($sale->items as $item)
        <div class="item-row">
            <div class="item-desc">
                {{ $item->medicine->name }}
                <div class="item-qty">{{ number_format((float) $item->quantity, 2) }} x {{ number_format((float) $item->unit_price, 2) }}</div>
            </div>
            <div class="item-price">{{ number_format((float) $item->total_price, 2) }}</div>
        </div>
    @endforeach

    <div class="grand-total">
        <span>TOTAL</span>
        <span>{{ number_format((float) $sale->total_amount, 2) }}</span>
    </div>

    <div class="paid-box">PAID</div>

    <div class="separator-dashed"></div>

    <div class="ref-line">{{ $sale->sale_number }}</div>

    <div class="footer">
        Thank you for choosing Advanced HMS
    </div>

</body>
</html>
