import { QUALITY_TIERS } from '../data/estimationData';
import { formatShortDate } from '../data/projectLifecycle';
import { ProjectRequest } from '../types';
import {
  formatINR,
  formatINRCompact,
  formatNumberIN,
  getFloorLabel,
} from './formatters';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function openWelcomeLetterPDF(
  request: ProjectRequest,
  builderSignatory = 'Space Designers and Constructions Pvt Limited'
): void {
  const projectName = request.projectSnapshot.name || 'Your Dream Home';
  const customerName = request.customer.fullName || 'Valued Homeowner';
  const siteAddress = request.customer.siteAddress || 'India';
  const customerPhone = request.customer.phone || '';
  const customerEmail = request.customer.email || '';
  const todayLabel = formatShortDate(new Date());
  const tierObj = QUALITY_TIERS.find(
    (t) => t.id === request.projectSnapshot.qualityTier
  );
  const packageLabel = request.projectSnapshot.useCustomRatePerSqFt
    ? `Custom Rate (₹${formatNumberIN(request.projectSnapshot.customRatePerSqFt)}/sq.ft.)`
    : tierObj?.label ?? 'Standard Home';

  const engineerName =
    request.resourceAllocation?.siteEngineerName || 'To be assigned at Step 05';
  const engineerPhone = request.resourceAllocation?.siteEngineerPhone || '';
  const architectName =
    request.resourceAllocation?.architectName || 'To be assigned at Step 05';
  const architectPhone = request.resourceAllocation?.architectPhone || '';

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Welcome Letter — ${escapeHtml(projectName)} (${escapeHtml(request.referenceCode)})</title>
  <style>
    @page { size: A4; margin: 16mm; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Arial, sans-serif;
      background: #F1F5F9;
      color: #0F172A;
      line-height: 1.6;
      padding: 24px 16px 48px;
    }
    .toolbar {
      max-width: 794px;
      margin: 0 auto 16px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      background: #064E3B;
      color: #FFFFFF;
      padding: 12px 18px;
      border-radius: 12px;
      box-shadow: 0 6px 18px rgba(6, 78, 59, 0.16);
    }
    .toolbar-info { font-size: 12.5px; color: #D1FAE5; }
    .toolbar-info strong { color: #FFFFFF; }
    .btn {
      background: #F59E0B;
      color: #0F172A;
      border: none;
      border-radius: 8px;
      padding: 9px 16px;
      font-size: 12.5px;
      font-weight: 800;
      cursor: pointer;
    }
    .btn:hover { background: #FBBF24; }
    .sheet {
      max-width: 794px;
      margin: 0 auto;
      background: #FFFFFF;
      border-radius: 14px;
      overflow: hidden;
      box-shadow: 0 12px 32px rgba(15, 23, 42, 0.08);
      border: 1px solid #E2E8F0;
    }
    .letterhead {
      background: linear-gradient(135deg, #064E3B 0%, #047857 100%);
      color: #FFFFFF;
      padding: 28px 36px 24px;
      border-bottom: 5px solid #D97706;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 20px;
    }
    .brand-title {
      font-size: 20px;
      font-weight: 800;
      letter-spacing: -0.01em;
    }
    .brand-sub {
      font-size: 11.5px;
      color: #A7F3D0;
      margin-top: 3px;
    }
    .ref-box {
      text-align: right;
      font-size: 11px;
      color: #D1FAE5;
      white-space: nowrap;
    }
    .ref-code {
      display: inline-block;
      margin-top: 4px;
      background: rgba(255,255,255,0.14);
      border: 1px solid rgba(253,230,138,0.45);
      color: #FEF3C7;
      font-family: Consolas, monospace;
      font-weight: 700;
      padding: 3px 10px;
      border-radius: 999px;
      font-size: 11.5px;
    }
    .body {
      padding: 32px 38px 34px;
    }
    .doc-badge {
      display: inline-block;
      background: #ECFDF5;
      color: #064E3B;
      border: 1px solid #A7F3D0;
      font-size: 10.5px;
      font-weight: 800;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      padding: 4px 12px;
      border-radius: 999px;
      margin-bottom: 14px;
    }
    .meta-row {
      display: flex;
      justify-content: space-between;
      gap: 16px;
      margin-bottom: 20px;
      font-size: 12.5px;
      color: #334155;
      border-bottom: 1px solid #E2E8F0;
      padding-bottom: 14px;
    }
    .salutation {
      font-size: 15px;
      font-weight: 700;
      color: #0F172A;
      margin-bottom: 12px;
    }
    .para {
      font-size: 13px;
      color: #334155;
      margin-bottom: 13px;
      text-align: justify;
    }
    .summary-card {
      background: #F8FAFC;
      border: 1px solid #E2E8F0;
      border-left: 4px solid #064E3B;
      border-radius: 10px;
      padding: 16px 20px;
      margin: 18px 0;
    }
    .summary-title {
      font-size: 11.5px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #064E3B;
      margin-bottom: 10px;
    }
    .summary-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 10px 24px;
      font-size: 12.2px;
    }
    .kv-label { color: #64748B; font-size: 10.8px; font-weight: 600; }
    .kv-val { color: #0F172A; font-weight: 700; margin-top: 1px; }
    .promises {
      background: #FFFBEB;
      border: 1px solid #FDE68A;
      border-radius: 10px;
      padding: 14px 20px;
      margin: 16px 0 22px;
    }
    .promises-title {
      font-size: 11.5px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #92400E;
      margin-bottom: 8px;
    }
    .promises ul {
      padding-left: 18px;
      font-size: 12.2px;
      color: #475569;
    }
    .promises li { margin-bottom: 5px; }
    .signoff {
      margin-top: 26px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 24px;
      border-top: 1px solid #E2E8F0;
      padding-top: 20px;
    }
    .sig-line {
      width: 210px;
      border-bottom: 1.5px solid #94A3B8;
      margin: 30px 0 6px;
    }
    .sig-name { font-size: 13px; font-weight: 800; color: #064E3B; }
    .sig-role { font-size: 11px; color: #64748B; }
    .footer-note {
      background: #F8FAFC;
      border-top: 1px solid #E2E8F0;
      padding: 12px 38px;
      font-size: 10.5px;
      color: #64748B;
      text-align: center;
    }
    @media print {
      body { background: #FFFFFF; padding: 0; }
      .toolbar { display: none !important; }
      .sheet { box-shadow: none; border: none; border-radius: 0; max-width: 100%; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <div class="toolbar-info">
      <strong>Welcome Letter PDF Preview</strong> · Ready to save as PDF or print on company letterhead
    </div>
    <button class="btn" onclick="window.print()">Download PDF / Print</button>
  </div>

  <div class="sheet">
    <div class="letterhead">
      <div>
        <div class="brand-title">Space Designers and Constructions Pvt Limited</div>
        <div class="brand-sub">Turnkey Residential Construction · Architecture · Project Management</div>
      </div>
      <div class="ref-box">
        <div>Date: <strong>${escapeHtml(todayLabel)}</strong></div>
        <div class="ref-code">${escapeHtml(request.referenceCode)}</div>
      </div>
    </div>

    <div class="body">
      <div class="doc-badge">Official Client Welcome Letter</div>

      <div class="meta-row">
        <div>
          <strong>To:</strong> ${escapeHtml(customerName)}<br />
          <strong>Site Location:</strong> ${escapeHtml(siteAddress)}
        </div>
        <div style="text-align:right;">
          ${customerPhone ? `<strong>Phone:</strong> ${escapeHtml(customerPhone)}<br />` : ''}
          ${customerEmail ? `<strong>Email:</strong> ${escapeHtml(customerEmail)}` : ''}
        </div>
      </div>

      <div class="salutation">Dear ${escapeHtml(customerName)},</div>

      <p class="para">
        A very warm welcome to the <strong>Space Designers and Constructions Pvt Limited</strong> family!
        Thank you for placing your trust in us to design and build your dream residence,
        <strong>${escapeHtml(projectName)}</strong>. Building a home is one of life’s most meaningful milestones,
        and our entire engineering and architectural team is committed to delivering it with complete
        transparency, superior craftsmanship, and on-time execution.
      </p>

      <p class="para">
        Your project has been officially registered on our Digital Customer Portal under reference
        <strong>${escapeHtml(request.referenceCode)}</strong>. Below is a quick snapshot of your project
        details and assigned team for your records:
      </p>

      <div class="summary-card">
        <div class="summary-title">Project Registration Summary</div>
        <div class="summary-grid">
          <div>
            <div class="kv-label">Project Name</div>
            <div class="kv-val">${escapeHtml(projectName)}</div>
          </div>
          <div>
            <div class="kv-label">Reference Code</div>
            <div class="kv-val">${escapeHtml(request.referenceCode)}</div>
          </div>
          <div>
            <div class="kv-label">Built-Up Living Area &amp; Floors</div>
            <div class="kv-val">${formatNumberIN(request.estimateSnapshot.totalBuiltUpArea)} sq.ft. · ${escapeHtml(getFloorLabel(request.projectSnapshot.floors))}</div>
          </div>
          <div>
            <div class="kv-label">Selected Finish Package</div>
            <div class="kv-val">${escapeHtml(packageLabel)}</div>
          </div>
          <div>
            <div class="kv-label">Estimated Project Budget</div>
            <div class="kv-val">${escapeHtml(formatINR(request.estimateSnapshot.grandTotal))} (${escapeHtml(formatINRCompact(request.estimateSnapshot.grandTotal))})</div>
          </div>
          <div>
            <div class="kv-label">Estimated Build Timeline</div>
            <div class="kv-val">~${request.estimateSnapshot.estimatedMonths} Months</div>
          </div>
          <div>
            <div class="kv-label">Dedicated Site Engineer</div>
            <div class="kv-val">${escapeHtml(engineerName)}${engineerPhone ? ` (${escapeHtml(engineerPhone)})` : ''}</div>
          </div>
          <div>
            <div class="kv-label">Lead Architect</div>
            <div class="kv-val">${escapeHtml(architectName)}${architectPhone ? ` (${escapeHtml(architectPhone)})` : ''}</div>
          </div>
        </div>
      </div>

      <div class="promises">
        <div class="promises-title">What You Can Expect From Us</div>
        <ul>
          <li><strong>10-Step Live Digital Tracking:</strong> Monitor every stage from Document Collection to Key Handover with clear start &amp; end dates.</li>
          <li><strong>Shared Document Vault:</strong> Securely upload and access your Sale Deed, Patta, Floor Plan, Panchayat/Online Approvals &amp; Fee Receipts anytime.</li>
          <li><strong>Stage-Wise Site Photos &amp; Quality Ratings:</strong> Review timestamped site progress photos and rate every completed milestone.</li>
          <li><strong>Transparent Milestone Billing:</strong> Clear stage-wise payment schedules with instant digital receipts and UTR tracking.</li>
        </ul>
      </div>

      <p class="para">
        We are excited to begin this journey with you and look forward to handing over the keys to
        your beautiful new home. Please feel free to reach out to your assigned project team anytime.
      </p>

      <div class="signoff">
        <div>
          <div style="font-size:12.5px; color:#334155;">Warm regards,</div>
          <div class="sig-line"></div>
          <div class="sig-name">Managing Director / Project Head</div>
          <div class="sig-role">${escapeHtml(builderSignatory)}</div>
        </div>
        <div style="text-align:right;">
          <div style="font-size:11px; color:#64748B;">Acknowledged by Homeowner</div>
          <div class="sig-line" style="margin-left:auto;"></div>
          <div class="sig-name" style="color:#0F172A;">${escapeHtml(customerName)}</div>
          <div class="sig-role">Date: _____________________</div>
        </div>
      </div>
    </div>

    <div class="footer-note">
      Space Designers and Constructions Pvt Limited · System-generated Official Welcome Letter (${escapeHtml(request.referenceCode)})
    </div>
  </div>
</body>
</html>`;

  const win = window.open('', '_blank', 'width=920,height=980');
  if (!win) {
    alert(
      'Pop-up blocked! Please allow pop-ups for this site to open the Welcome Letter PDF.'
    );
    return;
  }
  win.document.open();
  win.document.write(html);
  win.document.close();
  // Trigger print-to-PDF dialog automatically once rendered
  setTimeout(() => {
    try {
      win.focus();
      win.print();
    } catch {
      // user can click Download PDF / Print button in toolbar
    }
  }, 350);
}
