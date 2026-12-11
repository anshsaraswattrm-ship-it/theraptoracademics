import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  FaSearch,
  FaGraduationCap,
  FaUniversity,
  FaClock,
  FaMapMarkerAlt,
  FaCheckCircle,
  FaArrowRight,
  FaTimes,
  FaBriefcase,
  FaBookOpen,
  FaUserCheck,
  FaFilter,
  FaStar,
  FaExchangeAlt,
  FaPrint,
  FaShareAlt
} from 'react-icons/fa';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import SEO from '../components/SEO';
import { institutionsData } from '../data/institutionsData';
import logo from '../assets/logo.png';

const COLLEGE_IMAGES = {
  "La Vallette": "https://res.cloudinary.com/ppkvzeli/image/upload/v1795688615/La_valletta_campus_img.webp",
  "Avanza": "https://res.cloudinary.com/ppkvzeli/image/upload/v1795688613/Avanza_Campus_Img.webp",
  "Uniplural": "https://res.cloudinary.com/ppkvzeli/image/upload/v1795688614/Uniplural_Academy_campus_img1.webp",
  "Malita": "https://res.cloudinary.com/ppkvzeli/image/upload/v1795688614/MICM.webp",
  "Learn Key": "https://res.cloudinary.com/ppkvzeli/image/upload/v1795688614/Learn_Key_Training_Institute_campus_img_2.webp",
  "21 Academy": "https://res.cloudinary.com/ppkvzeli/image/upload/v1795688614/21_Academy_Campus_Img.webp",
  "Think Talent": "https://res.cloudinary.com/ppkvzeli/image/upload/v1795688615/Think_Talent_Campus_Img.webp",
  "EEC-ITIS": "https://res.cloudinary.com/ppkvzeli/image/upload/v1795688613/EEC-ITIS_Malta_Campus_Img.webp",
  "Swiss School": "https://res.cloudinary.com/ppkvzeli/image/upload/v1795688614/Swiss_School_Of_Management.webp",
  "BESC": "https://res.cloudinary.com/ppkvzeli/image/upload/v1795688613/BESC_Graduate_College_Campus_Img.webp",
  "Global College": "https://res.cloudinary.com/ppkvzeli/image/upload/v1795688613/Global_College_Malta_Campus_Img.webp",
  "GBS": "https://res.cloudinary.com/ppkvzeli/image/upload/v1795688613/GBS_Malta_Campus_Img.webp"
};

const DEFAULT_FALLBACK_IMAGES = Object.values(COLLEGE_IMAGES);

const getCollegeImage = (college, index = 0) => {
  if (college?.image) return college.image;
  const name = college?.name || '';
  for (const [key, url] of Object.entries(COLLEGE_IMAGES)) {
    if (name.toLowerCase().includes(key.toLowerCase())) {
      return url;
    }
  }
  return DEFAULT_FALLBACK_IMAGES[index % DEFAULT_FALLBACK_IMAGES.length];
};

const STREAM_FILTERS = [
  'All Courses',
  'Nursing & Healthcare',
  'Business & MBA',
  'IT, AI & Cloud',
  'Hospitality & Tourism',
  'HR, Psychology & Coaching'
];

const LEVEL_FILTERS = [
  'All Levels',
  'Level 4',
  'Level 5',
  'Level 6',
  'Level 7'
];

const to2027 = (val) => {
  if (typeof val !== 'string') return val;
  return val.replace(/\b2026\b/g, '2027');
};

const getCollegeSlug = (collegeName = '') => {
  const short = collegeName.split('–')[0].trim().toLowerCase();
  return short.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
};

const getCourseSlug = (collegeSlug = '', formattedTitle = '') => {
  const titleSlug = formattedTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `${collegeSlug}--${titleSlug}`;
};

const formatCourseTitle = (title = '', collegeName = '') => {
  let clean = to2027(title);
  if (/la\s*vallette/i.test(collegeName) && /\bmba\b/i.test(clean)) {
    clean = clean
      .replace(/^Level\s*7\s+/i, '')
      .replace(/\(\s*2\s*Years?\s*\)/gi, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (!/\(MQF\/EQF Level 7\)/i.test(clean)) {
      clean = `${clean} (MQF/EQF Level 7)`;
    }
  }
  return clean;
};

const detectMqfLevel = (course) => {
  const title = course?.title || '';
  const levelDetail = (course?.keyDetails || []).find((d) =>
    /mqf|eqf|level/i.test(d.label)
  );
  const levelSource = `${title} ${levelDetail ? levelDetail.value : ''}`;

  const explicitMatch = levelSource.match(/\bLevel\s*([4567])\b/i);
  if (explicitMatch) {
    return `Level ${explicitMatch[1]}`;
  }

  if (/pre[-\s]*tertiary|award|foundation/i.test(title)) return 'Level 4';
  if (/undergraduate\s*diploma|undergraduate\s*certificate|higher\s*diploma|\bdiploma\b|bridging|\bnbc\b/i.test(title)) {
    return 'Level 5';
  }
  if (/bachelor|\bb\.?sc\b|\bba\b|\bbba\b|honours|top[-\s]*up/i.test(title)) {
    return 'Level 6';
  }
  if (/master|\bmba\b|\bm\.?sc\b|postgraduate|pg\s*diploma|doctor\s*of\s*business|\bdba\b/i.test(title)) {
    return 'Level 7';
  }

  return 'Level 5';
};

const detectDomainCluster = (title = '') => {
  const t = title.toLowerCase();

  if (/nursing|early years|early childhood|health and social care|health, social care|public health|occupational health|neuroscience|care/i.test(t) && !/wellness coaching/i.test(t)) {
    return 'nursing-health';
  }
  if (/logistics|supply chain/i.test(t)) {
    return 'logistics-supply-chain';
  }
  if (/hospitality|tourism|hotel|resort|events management|sports management/i.test(t)) {
    return 'hospitality-tourism';
  }
  if (/human resource|\bhrm\b|psycholog|wellness coaching/i.test(t)) {
    return 'hr-psychology-coaching';
  }
  if (
    /information\s*technology|software\s*design|artificial\s*intelligence|cloud\s*computing|computer\s*science|cyber\s*security|digital\s*marketing|\bin\s+it\b/i.test(
      t
    )
  ) {
    return 'it-ai-digital';
  }
  if (/business|management|administration|accounting|finance|\bmba\b|\bdba\b|marketing|leadership/i.test(t)) {
    return 'business-mgmt';
  }
  return 'general';
};

// STRICT TECH / IT / AI / CLOUD STREAM DETECTOR
const detectStream = (course) => {
  const title = (course?.title || '').toLowerCase();

  if (
    /information\s*technology|software\s*design|artificial\s*intelligence|cloud\s*computing|computer\s*science|cyber\s*security|digital\s*marketing|\bin\s+it\b/i.test(
      title
    )
  ) {
    return 'IT, AI & Cloud';
  }
  if (
    /nursing|early years|early childhood|health and social care|health, social care|public health|occupational health|neuroscience/i.test(
      title
    )
  ) {
    return 'Nursing & Healthcare';
  }
  if (/hospitality|tourism|hotel|resort|events management|sports management/i.test(title)) {
    return 'Hospitality & Tourism';
  }
  if (/human resource|\bhrm\b|psycholog|wellness coaching/i.test(title)) {
    return 'HR, Psychology & Coaching';
  }
  return 'Business & MBA';
};

const findSameCourseInOtherColleges = (currentItem, allCoursesList) => {
  if (!currentItem) return [];

  const currentTitle = currentItem.formattedTitle.toLowerCase();
  const currentDomain = detectDomainCluster(currentItem.formattedTitle);

  const isBusinessOrMgmtCourse =
    currentDomain === 'business-mgmt' ||
    /business|management|administration|accounting|finance|leadership|mba|bba/i.test(currentTitle);

  const isItOrTechCourse =
    currentDomain === 'it-ai-digital' ||
    /information\s*technology|software\s*design|artificial\s*intelligence|cloud\s*computing|computer\s*science|cyber\s*security|digital\s*marketing|\bin\s+it\b/i.test(
      currentTitle
    );

  const candidates = allCoursesList.filter((other) => {
    if (other.collegeId === currentItem.collegeId) return false;
    if (other.level !== currentItem.level) return false;

    const otherTitle = other.formattedTitle.toLowerCase();
    const otherDomain = detectDomainCluster(other.formattedTitle);

    if (isItOrTechCourse) {
      return (
        otherDomain === 'it-ai-digital' ||
        /information\s*technology|software\s*design|artificial\s*intelligence|cloud\s*computing|computer\s*science|cyber\s*security|digital\s*marketing|\bin\s+it\b/i.test(
          otherTitle
        )
      );
    }

    if (isBusinessOrMgmtCourse) {
      return (
        otherDomain === 'business-mgmt' ||
        /business|management|administration|accounting|finance|leadership|mba|bba/i.test(otherTitle)
      );
    }

    if (otherDomain === currentDomain && currentDomain !== 'general') {
      return true;
    }

    return other.stream === currentItem.stream;
  });

  const byCollege = new Map();
  candidates.forEach((other) => {
    const score = detectDomainCluster(other.formattedTitle) === currentDomain ? 2 : 1;
    const existing = byCollege.get(other.collegeId);
    if (!existing || score > existing.score) {
      byCollege.set(other.collegeId, { item: other, score });
    }
  });

  return Array.from(byCollege.values())
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.item);
};

const extractDuration = (course, collegeName = '') => {
  if (/la\s*vallette/i.test(collegeName) && /\bmba\b/i.test(course?.title || '')) {
    return '18 Months';
  }
  const durItem = course?.keyDetails?.find((d) => /duration|length/i.test(d.label));
  if (durItem) {
    const cleanVal = to2027(durItem.value);
    const shortMatch = cleanVal.match(/(\d+(?:\.\d+)?\s*(?:Years?|Months?|Weeks?))/i);
    return shortMatch ? shortMatch[1] : cleanVal.split('│')[0].split('|')[0].trim();
  }
  const titleMatch = (course?.title || '').match(/\((\d+(?:\.\d+)?\s*(?:Years?|Months?))\)/i);
  return titleMatch ? titleMatch[1] : 'Full-Time (2027)';
};

const EURO_PRICE_RE = /€\s?[\d,]+(?:\s*(?:\/?\s*(?:Yr|Year|per\s+year)))?/i;
const EURO_PRICE_GLOBAL_RE = /€\s?[\d,]+(?:\s*(?:\/?\s*(?:Yr|Year|per\s+year)))?/gi;
const NON_EU_TAG_RE = /\bnon[-\u2010-\u2015\s]*eu\b|\binternational\s*(?:students?|fee|tuition|rate)?\b/i;

const isStrictlyNonEuTag = (str = '') => {
  if (!NON_EU_TAG_RE.test(str)) return false;
  const stripped = str.replace(/\bnon[-\u2010-\u2015\s]*eu\b/gi, '');
  return !/\b(?:eu|eea)\b/i.test(stripped);
};

const isEuOnlyTag = (str = '') => {
  if (NON_EU_TAG_RE.test(str)) return false;
  return /\b(?:eu|eea|malta\s*\/\s*eu)\b/i.test(str);
};

const isAuxFeeLabel = (str = '') =>
  /\b(?:application|registration|admin|processing|deposit|exam|visa|insurance|refund|grant|get\s*qualified)\b/i.test(
    str
  ) && !/\b(?:tuition|course\s*fee|program(?:me)?\s*fee)\b/i.test(str);

const extractNonEuHeadlineFromText = (rawText = '') => {
  const text = to2027(rawText || '');
  if (!text || !/€/.test(text)) return '';

  const segments = text
    .split(/\s*(?:\||│|;|•|\n)\s*/)
    .map((s) => s.trim())
    .filter(Boolean);

  // 1. Check any segment explicitly tagged Non-EU / International
  for (const seg of segments) {
    if (!NON_EU_TAG_RE.test(seg) || !/€/.test(seg)) continue;

    const stripped = seg.replace(/\bnon[-\u2010-\u2015\s]*eu\b/gi, '');
    const alsoHasEu = /\b(?:eu|eea)\b/i.test(stripped);

    if (!alsoHasEu) {
      // Pure Non-EU segment: always pick the first Euro tuition figure in this segment
      // (ignores trailing deposit/third-party sentences like ". A €2,000 third-country...")
      const firstEuro = seg.match(EURO_PRICE_RE);
      if (firstEuro) return firstEuro[0].replace(/\s+/g, ' ').trim();
    } else {
      // Segment contains both EU and Non-EU without a pipe delimiter
      const afterColon = seg.match(
        /\bnon[-\u2010-\u2015\s]*eu\b[^€\n.)]{0,20}?(€\s?[\d,]+(?:\s*(?:\/?\s*(?:Yr|Year|per\s+year)))?)/i
      );
      if (afterColon) return afterColon[1].replace(/\s+/g, ' ').trim();

      const beforeParen = seg.match(
        /(€\s?[\d,]+(?:\s*(?:\/?\s*(?:Yr|Year|per\s+year)))?)\s*(?:\/\s*€\s?[\d,]+[^(\n]*)?\(\s*non[-\u2010-\u2015\s]*eu\b/i
      );
      if (beforeParen) return beforeParen[1].replace(/\s+/g, ' ').trim();
    }
  }

  // 2. Multiple segments where one is EU-only and another has a tuition Euro figure
  const hasAnyEuOnlySeg = segments.some((s) => isEuOnlyTag(s) && /€/.test(s));
  if (hasAnyEuOnlySeg) {
    const nonEuSegs = segments.filter((s) => !isEuOnlyTag(s) && !isAuxFeeLabel(s) && /€/.test(s));
    if (nonEuSegs.length > 0) {
      const m = nonEuSegs[0].match(EURO_PRICE_RE);
      if (m) return m[0].replace(/\s+/g, ' ').trim();
    }
  }

  return '';
};

const extractFeeInfo = (course, college) => {
  const allFeeKeyDetails = (course?.keyDetails || []).filter((d) =>
    /fee|tuition|non[-\u2010-\u2015\s]*eu/i.test(`${d.label} ${d.value}`)
  );
  const tuitionKeyDetails = allFeeKeyDetails.filter((d) => !isAuxFeeLabel(d.label));
  const courseFeeItems = tuitionKeyDetails.length > 0 ? tuitionKeyDetails : allFeeKeyDetails;

  const allFeeStructs = course?.feeStructure || [];
  const tuitionFeeStructs = allFeeStructs.filter((f) => !isAuxFeeLabel(f.category));
  const nonEuFeeStruct = tuitionFeeStructs.find(
    (f) =>
      isStrictlyNonEuTag(f.category) ||
      NON_EU_TAG_RE.test(`${f.amount || ''} ${f.notes || ''}`)
  );
  const defaultFeeStruct =
    tuitionFeeStructs.find((f) => /tuition|course|total|program/i.test(f.category)) ||
    tuitionFeeStructs[0] ||
    allFeeStructs[0];

  const primaryRaw = to2027(
    courseFeeItems[0]?.value ||
      nonEuFeeStruct?.amount ||
      defaultFeeStruct?.amount ||
      college?.highlights?.tuitionFeeSummary ||
      'Contact Jaipur Desk'
  );

  let headline = '';

  // Priority 1: Course keyDetails — inspect value first (never let label "EU / Non-EU" grab EU price)
  for (const d of courseFeeItems) {
    const foundInVal = extractNonEuHeadlineFromText(d.value);
    if (foundInVal) {
      headline = foundInVal;
      break;
    }
    if (isStrictlyNonEuTag(d.label)) {
      const m = to2027(d.value || '').match(EURO_PRICE_RE);
      if (m) {
        headline = m[0].replace(/\s+/g, ' ').trim();
        break;
      }
    }
  }

  // Priority 2: Course feeStructure tuition items
  if (!headline) {
    for (const f of tuitionFeeStructs) {
      const foundInAmt = extractNonEuHeadlineFromText(f.amount);
      if (foundInAmt) {
        headline = foundInAmt;
        break;
      }
      if (isStrictlyNonEuTag(f.category)) {
        const m = to2027(f.amount || '').match(EURO_PRICE_RE);
        if (m) {
          headline = m[0].replace(/\s+/g, ' ').trim();
          break;
        }
      }
      if (NON_EU_TAG_RE.test(f.notes || '') && !isEuOnlyTag(f.category)) {
        const m = to2027(f.amount || '').match(EURO_PRICE_RE);
        if (m) {
          headline = m[0].replace(/\s+/g, ' ').trim();
          break;
        }
      }
    }
  }

  // Priority 3: Fallback cleanly from primaryRaw (if EU vs another price exists without explicit Non-EU tag, pick higher tuition)
  if (!headline) {
    const foundInPrimary = extractNonEuHeadlineFromText(primaryRaw);
    if (foundInPrimary) {
      headline = foundInPrimary;
    } else {
      const cleanSegments = primaryRaw
        .split(/\s*(?:\||│|;|•|\n)\s*/)
        .map((s) => s.trim())
        .filter((s) => s && !isAuxFeeLabel(s));

      const tuitionPool = cleanSegments.join(' | ') || primaryRaw;
      const allEuros = (tuitionPool.match(EURO_PRICE_GLOBAL_RE) || []).map((str) => ({
        text: str.replace(/\s+/g, ' ').trim(),
        num: Number(str.replace(/[^\d]/g, '')) || 0
      }));

      if (allEuros.length > 1 && /\b(?:eu|eea)\b/i.test(tuitionPool)) {
        allEuros.sort((a, b) => b.num - a.num);
        headline = allEuros[0].text;
      } else if (allEuros.length > 0) {
        headline = allEuros[0].text;
      } else {
        const summaryFallback =
          extractNonEuHeadlineFromText(college?.highlights?.tuitionFeeSummary || '') ||
          (to2027(college?.highlights?.tuitionFeeSummary || '').match(EURO_PRICE_RE)?.[0] || '');
        headline = summaryFallback
          ? summaryFallback.replace(/\s+/g, ' ').trim()
          : primaryRaw.split('|')[0].trim();
      }
    }
  }

  const combinedFeePool = to2027(
    [
      ...courseFeeItems.map((d) => `${d.label}: ${d.value}`),
      ...allFeeStructs.map((f) => `${f.category}: ${f.amount} ${f.notes || ''}`),
      college?.highlights?.tuitionFeeSummary || ''
    ]
      .filter(Boolean)
      .join(' | ')
  );

  const payAfterVisa =
    /after\s*visa/i.test(combinedFeePool) ||
    /after\s*visa/i.test(college?.highlights?.tuitionFeeSummary || '') ||
    /after\s*offer/i.test(college?.highlights?.applicationFee || '');

  return {
    headline,
    fullText: primaryRaw,
    payAfterVisa
  };
};

const escapeHtml = (val) =>
  String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

// ISOLATED FRESH IFRAME PRINT — ZERO SCROLL / LENIS / REACT / FRAMER-MOTION BUGS, FIXED BOTTOM FOOTER ON EVERY PAGE EVERY TIME
const printCourseInIframe = (item) => {
  if (!item || typeof document === 'undefined') return;

  const { course, college, formattedTitle, level, duration, feeInfo } = item;
  const absoluteLogoUrl = new URL(logo, window.location.origin).href;
  const collegeNameClean = college.name.split('–')[0].trim();
  const locationClean = to2027(college.location || '');
  const intakeClean = to2027(college.highlights?.intake || '2027 Intakes Open');
  const ieltsClean = to2027(college.highlights?.ielts || 'No IELTS / PTE');
  const gapClean = to2027(college.highlights?.gap || 'Flexible');

  const watermarkHtml = Array.from({ length: 48 })
    .map(() => `<div class="wm-item">theraptoracademics.com</div>`)
    .join('');

  const overviewHtml = course.overview
    ? `
      <div class="card avoid-break">
        <div class="section-title">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="#dc2626"><path d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" stroke="#dc2626" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>
          PROGRAMME OVERVIEW
        </div>
        <p class="overview-text">${escapeHtml(to2027(course.overview))}</p>
      </div>
    `
    : '';

  const entryReqHtml =
    course.entryRequirements && course.entryRequirements.length > 0
      ? `
      <div class="card avoid-break">
        <div class="section-title">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#059669" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><polyline points="17 11 19 13 23 9"/></svg>
          ENTRY REQUIREMENTS
        </div>
        <ul class="req-list">
          ${course.entryRequirements
            .map(
              (req) => `
              <li class="req-item avoid-break">
                <span class="req-check">&#10003;</span>
                <span>${escapeHtml(to2027(req))}</span>
              </li>
            `
            )
            .join('')}
        </ul>
      </div>
    `
      : '';

  const modulesHtml =
    course.modules && course.modules.length > 0
      ? `
      <div class="card">
        <div class="section-title">CORE CURRICULUM &amp; MODULES (${course.modules.length})</div>
        <div class="modules-grid">
          ${course.modules
            .map(
              (mod, idx) => `
              <div class="module-box avoid-break">
                <span class="module-num">${idx + 1}</span>
                <span class="module-text">${escapeHtml(to2027(mod))}</span>
              </div>
            `
            )
            .join('')}
        </div>
      </div>
    `
      : '';

  const careersHtml =
    course.careers && course.careers.length > 0
      ? `
      <div class="card">
        <div class="section-title">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#dc2626" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
          CAREER ROLES &amp; EXPECTED SCHENGEN SALARIES
        </div>
        <div class="salary-table-wrap">
          <table class="salary-table">
            <thead>
              <tr>
                <th>ROLE</th>
                <th>SECTOR / FOCUS</th>
                <th>STARTING</th>
                <th>MID / SENIOR</th>
              </tr>
            </thead>
            <tbody>
              ${course.careers
                .map(
                  (car) => `
                  <tr class="avoid-break">
                    <td class="td-role">${escapeHtml(to2027(car.role))}</td>
                    <td class="td-sector">${escapeHtml(to2027(car.sector || '-'))}</td>
                    <td class="td-start">${escapeHtml(to2027(car.startSalary || car.salary || '-'))}</td>
                    <td class="td-mid">${escapeHtml(to2027(car.midSalary || '-'))}</td>
                  </tr>
                `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `
      : '';

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(formattedTitle)} | The Raptor Academics</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 8mm 10mm;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      max-width: 100%;
      overflow: hidden;
      background: #ffffff;
      color: #0f172a;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    }
    @media print {
      html, body {
        width: 100% !important;
        max-width: 100% !important;
        height: auto !important;
        overflow: visible !important;
      }
    }
    .wm-layer {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      z-index: 40;
      pointer-events: none;
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      row-gap: 64px;
      column-gap: 28px;
      padding: 24px;
      opacity: 0.06;
      overflow: hidden;
    }
    .wm-item {
      display: flex;
      align-items: center;
      justify-content: center;
      transform: rotate(-24deg);
      font-size: 13px;
      font-weight: 900;
      letter-spacing: 0.1em;
      color: #0f2547;
      white-space: nowrap;
    }
    .fixed-footer {
      position: fixed;
      left: 0;
      right: 0;
      bottom: 0;
      width: 100%;
      z-index: 999;
      background: #ffffff;
      padding-top: 6px;
    }
    .footer-inner {
      background: #f8fafc;
      border-top: 2px solid #0f2547;
      padding: 8px 12px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      width: 100%;
    }
    .footer-left-title {
      margin: 0;
      font-size: 10px;
      font-weight: 900;
      color: #0f2547;
      line-height: 1.25;
    }
    .footer-left-sub {
      margin: 2px 0 0 0;
      font-size: 9px;
      color: #475569;
      line-height: 1.25;
    }
    .footer-right {
      text-align: right;
      flex-shrink: 0;
    }
    .footer-right-title {
      margin: 0;
      font-size: 9.5px;
      font-weight: 800;
      color: #0f2547;
      line-height: 1.25;
    }
    .footer-right-sub {
      margin: 2px 0 0 0;
      font-size: 8.5px;
      color: #64748b;
      line-height: 1.25;
    }
    .layout-table {
      position: relative;
      z-index: 10;
      width: 100%;
      max-width: 100%;
      border-collapse: collapse;
      table-layout: fixed;
    }
    .layout-table > thead {
      display: table-header-group;
    }
    .layout-table > tbody {
      display: table-row-group;
    }
    .layout-table > tfoot {
      display: table-footer-group;
    }
    .layout-table > thead > tr > td,
    .layout-table > tbody > tr > td,
    .layout-table > tfoot > tr > td {
      width: 100%;
      max-width: 100%;
      padding: 0 2px;
      vertical-align: top;
      overflow-wrap: break-word;
      word-wrap: break-word;
    }
    .header-box {
      border-bottom: 2px solid #0f2547;
      padding-bottom: 10px;
      margin-bottom: 14px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
      width: 100%;
    }
    .header-logo {
      height: 54px;
      width: auto;
      object-fit: contain;
      display: block;
    }
    .header-right {
      text-align: right;
      line-height: 1.3;
      min-width: 0;
      flex: 1;
    }
    .prospectus-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: #fef2f2;
      color: #dc2626;
      border: 1px solid #fecaca;
      font-size: 9px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      padding: 4px 12px;
      border-radius: 9999px;
      line-height: 1;
    }
    .header-contact {
      margin: 5px 0 0 0;
      font-size: 10.5px;
      font-weight: 800;
      color: #0f2547;
    }
    .header-address {
      margin: 2px 0 0 0;
      font-size: 9.5px;
      font-weight: 500;
      color: #475569;
    }
    .content-stack {
      display: flex;
      flex-direction: column;
      gap: 14px;
      width: 100%;
    }
    .hero-banner {
      background: linear-gradient(90deg, #0b1930 0%, #0f2547 100%);
      color: #ffffff;
      padding: 16px 22px;
      border-radius: 16px;
      width: 100%;
    }
    .pill-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      margin-bottom: 8px;
    }
    .pill-red {
      background: #dc2626;
      color: #ffffff;
      font-size: 9.5px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      padding: 4px 10px;
      border-radius: 9999px;
      line-height: 1;
    }
    .pill-glass {
      background: rgba(255, 255, 255, 0.16);
      color: #dbeafe;
      font-size: 9.5px;
      font-weight: 700;
      padding: 4px 10px;
      border-radius: 9999px;
      line-height: 1;
    }
    .pill-green {
      background: rgba(16, 185, 129, 0.2);
      color: #6ee7b7;
      border: 1px solid rgba(52, 211, 153, 0.35);
      font-size: 9.5px;
      font-weight: 800;
      padding: 4px 10px;
      border-radius: 9999px;
      line-height: 1;
    }
    .hero-title {
      margin: 0;
      font-size: 19px;
      font-weight: 900;
      line-height: 1.25;
      color: #ffffff;
    }
    .hero-meta {
      margin: 6px 0 0 0;
      font-size: 11px;
      font-weight: 600;
      color: rgba(191, 219, 254, 0.9);
    }
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 12px;
      width: 100%;
    }
    .card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 14px;
      padding: 14px 16px;
      min-width: 0;
      overflow-wrap: break-word;
      word-wrap: break-word;
    }
    .stat-label {
      display: block;
      font-size: 9.5px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #94a3b8;
    }
    .stat-fee {
      margin: 4px 0 0 0;
      font-size: 16px;
      font-weight: 900;
      color: #dc2626;
    }
    .stat-sub {
      margin: 4px 0 0 0;
      font-size: 10px;
      color: #64748b;
      line-height: 1.35;
    }
    .stat-intake {
      margin: 4px 0 0 0;
      font-size: 12px;
      font-weight: 800;
      color: #0f2547;
      line-height: 1.35;
    }
    .stat-rule {
      margin: 4px 0 0 0;
      font-size: 11px;
      font-weight: 700;
      color: #334155;
      line-height: 1.35;
    }
    .section-title {
      display: flex;
      align-items: center;
      gap: 7px;
      font-size: 11px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #0f2547;
      margin: 0 0 8px 0;
    }
    .overview-text {
      margin: 0;
      font-size: 11.5px;
      line-height: 1.6;
      color: #334155;
      text-align: justify;
    }
    .req-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .req-item {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      font-size: 11.5px;
      line-height: 1.45;
      color: #334155;
    }
    .req-check {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 14px;
      height: 14px;
      border-radius: 9999px;
      background: #059669;
      color: #ffffff;
      font-size: 9px;
      font-weight: 900;
      flex-shrink: 0;
      margin-top: 2px;
    }
    .modules-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px;
      width: 100%;
    }
    .module-box {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      padding: 9px 10px;
      display: flex;
      align-items: flex-start;
      gap: 8px;
      min-width: 0;
      overflow-wrap: break-word;
      word-wrap: break-word;
    }
    .module-num {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 18px;
      height: 18px;
      border-radius: 9999px;
      background: #0f2547;
      color: #ffffff;
      font-size: 9px;
      font-weight: 800;
      flex-shrink: 0;
      margin-top: 1px;
    }
    .module-text {
      font-size: 10.5px;
      font-weight: 600;
      color: #1e293b;
      line-height: 1.38;
      min-width: 0;
    }
    .salary-table-wrap {
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      overflow: hidden;
      width: 100%;
    }
    .salary-table {
      width: 100%;
      border-collapse: collapse;
      table-layout: fixed;
      font-size: 10.5px;
      text-align: left;
    }
    .salary-table thead {
      display: table-header-group;
      background: #f1f5f9;
      color: #0f2547;
    }
    .salary-table th {
      padding: 8px 10px;
      font-weight: 800;
      text-transform: uppercase;
      font-size: 9.5px;
      overflow-wrap: break-word;
      word-wrap: break-word;
    }
    .salary-table td {
      padding: 8px 10px;
      border-top: 1px solid #f1f5f9;
      vertical-align: top;
      line-height: 1.35;
      overflow-wrap: break-word;
      word-wrap: break-word;
    }
    .td-role { font-weight: 700; color: #0f2547; }
    .td-sector { color: #475569; }
    .td-start { font-weight: 800; color: #047857; }
    .td-mid { font-weight: 700; color: #1e293b; }
    .avoid-break {
      break-inside: avoid !important;
      page-break-inside: avoid !important;
    }
    .footer-spacer {
      height: 66px;
    }
  </style>
</head>
<body>
  <div class="wm-layer" aria-hidden="true">${watermarkHtml}</div>

  <div class="fixed-footer">
    <div class="footer-inner">
      <div>
        <p class="footer-left-title">The Raptor Academics — Overseas Education &amp; Malta Study Visa Consultants</p>
        <p class="footer-left-sub">120/64, New Sanganer Rd, Sector 12, Mansarovar, Jaipur, Rajasthan 302020</p>
      </div>
      <div class="footer-right">
        <p class="footer-right-title">Helpline: (+91) 72320 10105 &nbsp;|&nbsp; theraptoracademics@gmail.com</p>
        <p class="footer-right-sub">www.theraptoracademics.com &nbsp;•&nbsp; All fees in Euros (€) for 2027 intakes</p>
      </div>
    </div>
  </div>

  <table class="layout-table">
    <thead>
      <tr>
        <td>
          <div class="header-box">
            <div>
              <img id="raptor-print-logo" src="${escapeHtml(absoluteLogoUrl)}" alt="The Raptor Academics" class="header-logo" />
            </div>
            <div class="header-right">
              <span class="prospectus-badge">Official 2027 Course &amp; Fee Prospectus</span>
              <p class="header-contact">(+91) 72320 10105 &nbsp;|&nbsp; theraptoracademics@gmail.com &nbsp;|&nbsp; www.theraptoracademics.com</p>
              <p class="header-address">120/64, New Sanganer Rd, Sector 12, Mansarovar, Jaipur, Rajasthan 302020</p>
            </div>
          </div>
        </td>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>
          <div class="content-stack">
            <div class="hero-banner avoid-break">
              <div class="pill-row">
                <span class="pill-red">MQF/EQF ${escapeHtml(level)}</span>
                <span class="pill-glass">${escapeHtml(duration)}</span>
                ${feeInfo.payAfterVisa ? `<span class="pill-green">&#10003; Tuition After Visa Available</span>` : ''}
              </div>
              <h1 class="hero-title">${escapeHtml(formattedTitle)}</h1>
              <p class="hero-meta">${escapeHtml(collegeNameClean)} &nbsp;•&nbsp; &#128205; ${escapeHtml(locationClean)}</p>
            </div>

            <div class="stats-grid avoid-break">
              <div class="card">
                <span class="stat-label">Tuition Fee</span>
                <p class="stat-fee">${escapeHtml(feeInfo.headline)}</p>
                <p class="stat-sub">${escapeHtml(feeInfo.fullText)}</p>
              </div>
              <div class="card">
                <span class="stat-label">2027 Intake</span>
                <p class="stat-intake">${escapeHtml(intakeClean)}</p>
              </div>
              <div class="card">
                <span class="stat-label">English / Gap Rule</span>
                <p class="stat-rule">${escapeHtml(ieltsClean)} • Gap: ${escapeHtml(gapClean)}</p>
              </div>
            </div>

            ${overviewHtml}
            ${entryReqHtml}
            ${modulesHtml}
            ${careersHtml}
          </div>
        </td>
      </tr>
    </tbody>
    <tfoot>
      <tr>
        <td><div class="footer-spacer"></div></td>
      </tr>
    </tfoot>
  </table>
</body>
</html>`;

  const existingIframe = document.getElementById('raptor-course-print-iframe');
  if (existingIframe) {
    existingIframe.remove();
  }

  const iframe = document.createElement('iframe');
  iframe.id = 'raptor-course-print-iframe';
  iframe.setAttribute('aria-hidden', 'true');
  iframe.style.cssText =
    'position:fixed;top:0;left:-9999px;width:190mm;height:281mm;border:0;opacity:0;pointer-events:none;overflow:hidden;';
  document.body.appendChild(iframe);

  const iframeWin = iframe.contentWindow;
  const iframeDoc = iframeWin.document;
  iframeDoc.open();
  iframeDoc.write(html);
  iframeDoc.close();

  let hasTriggeredPrint = false;
  const triggerPrint = () => {
    if (hasTriggeredPrint) return;
    hasTriggeredPrint = true;
    try {
      iframeWin.scrollTo(0, 0);
      iframeWin.focus();
      iframeWin.print();
    } catch (err) {
      console.error('Print Error:', err);
    }
  };

  const logoImg = iframeDoc.getElementById('raptor-print-logo');
  if (logoImg && !logoImg.complete) {
    logoImg.onload = triggerPrint;
    logoImg.onerror = triggerPrint;
    setTimeout(triggerPrint, 600);
  } else {
    setTimeout(triggerPrint, 80);
  }
};

const copyTextToClipboard = async (text) => {
  if (navigator?.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    return true;
  } catch {
    return false;
  }
};

const CourseDetailModal = ({ item, allCoursesList, onSelectCourse, onClose }) => {
  const scrollContainerRef = useRef(null);
  const [copiedShare, setCopiedShare] = useState(false);

  useEffect(() => {
    if (!item) return;
    setCopiedShare(false);
    document.body.style.overflow = 'hidden';
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }

    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        printCourseInIframe(item);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [item]);

  const similarInOtherColleges = useMemo(() => {
    return findSameCourseInOtherColleges(item, allCoursesList);
  }, [item, allCoursesList]);

  if (!item) return null;

  const { course, college, formattedTitle, level, duration, feeInfo, collegeSlug, courseSlug } = item;

  const handlePrintModal = () => {
    printCourseInIframe(item);
  };

  const handleShareCourse = async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}#${courseSlug}`;
    window.history.replaceState(null, '', `#${courseSlug}`);
    await copyTextToClipboard(shareUrl);
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2200);
  };

  return (
    <div
      data-lenis-prevent="true"
      className="fixed inset-0 z-50 bg-[#071122]/80 backdrop-blur-md flex items-center justify-center p-3 md:p-6 overflow-y-auto"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 16 }}
        transition={{ duration: 0.22 }}
        className="bg-white w-full max-w-4xl rounded-[2rem] shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col my-auto relative z-10"
      >
        <div className="bg-gradient-to-r from-[#0b1930] to-[#0f2547] text-white px-6 py-5 md:px-8 flex items-start justify-between gap-4 shrink-0">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-red-600 text-white text-[10px] font-extrabold uppercase tracking-widest px-3 py-1 rounded-full">
                MQF/EQF {level}
              </span>
              <span className="bg-white/15 text-blue-100 text-[10px] font-bold px-3 py-1 rounded-full">
                {duration}
              </span>
              {feeInfo.payAfterVisa && (
                <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[10px] font-extrabold px-3 py-1 rounded-full">
                  ✓ Tuition After Visa Available
                </span>
              )}
            </div>
            <h3 className="text-xl md:text-2xl font-black leading-snug">
              {formattedTitle}
            </h3>
            <p className="text-xs text-blue-200/85 font-semibold flex flex-wrap items-center gap-2">
              <span>{college.name.split('–')[0].trim()}</span>
              <span>•</span>
              <span>📍 {to2027(college.location)}</span>
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleShareCourse}
              className={`px-3.5 py-2 rounded-full text-xs font-extrabold flex items-center gap-1.5 transition-colors cursor-pointer ${
                copiedShare
                  ? 'bg-emerald-500 text-white'
                  : 'bg-white/15 hover:bg-white/25 text-white'
              }`}
              title="Copy Direct Course Link"
            >
              {copiedShare ? <FaCheckCircle size={12} /> : <FaShareAlt size={12} />}
              {copiedShare ? 'Copied!' : 'Share'}
            </button>
            <button
              type="button"
              onClick={handlePrintModal}
              className="px-3.5 py-2 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-extrabold flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Print Syllabus & Details"
            >
              <FaPrint size={12} /> Print
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-red-600 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <FaTimes size={15} />
            </button>
          </div>
        </div>

        <div
          ref={scrollContainerRef}
          data-lenis-prevent="true"
          className="p-6 md:p-8 overflow-y-auto overscroll-contain space-y-6 bg-[#f8fafc] flex-1"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                Tuition Fee
              </span>
              <p className="text-lg font-black text-red-600 mt-1">{feeInfo.headline}</p>
              <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">{feeInfo.fullText}</p>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                2027 Intake
              </span>
              <p className="text-sm font-extrabold text-[#0f2547] mt-1">
                {to2027(college.highlights?.intake || '2027 Intakes Open')}
              </p>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                English / Gap Rule
              </span>
              <p className="text-xs font-bold text-slate-700 mt-1 leading-snug">
                {to2027(college.highlights?.ielts || 'No IELTS / PTE')} • Gap: {to2027(college.highlights?.gap || 'Flexible')}
              </p>
            </div>
          </div>

          {course.overview && (
            <div className="bg-white p-5 rounded-2xl border border-slate-200">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#0f2547] mb-2 flex items-center gap-2">
                <FaBookOpen className="text-red-600" /> Programme Overview
              </h4>
              <p className="text-sm text-slate-700 leading-relaxed text-justify">{to2027(course.overview)}</p>
            </div>
          )}

          {course.entryRequirements && course.entryRequirements.length > 0 && (
            <div className="bg-white p-5 rounded-2xl border border-slate-200">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#0f2547] mb-3 flex items-center gap-2">
                <FaUserCheck className="text-emerald-600" /> Entry Requirements
              </h4>
              <ul className="space-y-2">
                {course.entryRequirements.map((req, idx) => (
                  <li key={idx} className="text-xs md:text-sm text-slate-700 flex items-start gap-2">
                    <FaCheckCircle className="text-emerald-600 mt-1 shrink-0" size={13} />
                    <span>{to2027(req)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {course.modules && course.modules.length > 0 && (
            <div className="bg-white p-5 rounded-2xl border border-slate-200">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#0f2547] mb-3">
                Core Curriculum &amp; Modules ({course.modules.length})
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {course.modules.map((mod, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-800 font-semibold flex items-start gap-2.5"
                  >
                    <span className="w-5 h-5 rounded-full bg-[#0f2547] text-white text-[10px] font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span>{to2027(mod)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {course.careers && course.careers.length > 0 && (
            <div className="bg-white p-5 rounded-2xl border border-slate-200">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#0f2547] mb-3 flex items-center gap-2">
                <FaBriefcase className="text-red-600" /> Career Roles &amp; Expected Schengen Salaries
              </h4>
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100 text-[#0f2547] uppercase">
                    <tr>
                      <th className="p-3 font-extrabold">Role</th>
                      <th className="p-3 font-extrabold">Sector / Focus</th>
                      <th className="p-3 font-extrabold">Starting</th>
                      <th className="p-3 font-extrabold">Mid / Senior</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {course.careers.map((car, idx) => (
                      <tr key={idx}>
                        <td className="p-3 font-bold text-[#0f2547]">{to2027(car.role)}</td>
                        <td className="p-3 text-slate-600">{to2027(car.sector || '-')}</td>
                        <td className="p-3 font-extrabold text-emerald-700">{to2027(car.startSalary || car.salary || '-')}</td>
                        <td className="p-3 font-bold text-slate-800">{to2027(car.midSalary || '-')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {similarInOtherColleges.length > 0 && (
            <div className="bg-gradient-to-br from-[#eff6ff] to-white p-5 md:p-6 rounded-2xl border-2 border-blue-200/80 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#0f2547] flex items-center gap-2">
                  <FaExchangeAlt className="text-red-600" /> Also Offered At These Malta Institutions ({level} • {similarInOtherColleges.length})
                </h4>
                <span className="text-[11px] font-bold text-blue-800 bg-white px-2.5 py-0.5 rounded-full border border-blue-200">
                  Same {level} • Click to switch
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {similarInOtherColleges.map((alt) => (
                  <button
                    key={alt.id}
                    type="button"
                    onClick={() => onSelectCourse(alt)}
                    className="text-left bg-white hover:bg-[#0f2547] group/alt p-3.5 rounded-2xl border border-slate-200 hover:border-[#0f2547] shadow-2xs hover:shadow-md transition-all flex flex-col justify-between gap-1.5 cursor-pointer"
                  >
                    <div>
                      <p className="text-xs font-extrabold text-[#0f2547] group-hover/alt:text-white truncate">
                        {alt.collegeShortName}
                      </p>
                      <p className="text-[11px] font-semibold text-slate-500 group-hover/alt:text-blue-200 line-clamp-2 mt-0.5 leading-snug">
                        {alt.formattedTitle}
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-1 pt-1">
                      <span className="text-[11px] font-black text-red-600 group-hover/alt:text-amber-300">
                        {alt.feeInfo.headline}
                      </span>
                      <span className="text-[10px] font-extrabold text-blue-700 group-hover/alt:text-white inline-flex items-center gap-1">
                        Switch <FaArrowRight size={8} />
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="px-6 py-4 md:px-8 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <Link
            to={`/institutions#${collegeSlug}`}
            onClick={onClose}
            className="text-xs font-extrabold text-[#0f2547] hover:text-red-600 underline flex items-center gap-1.5"
          >
            Open Full {college.name.split('–')[0].trim()} Profile <FaArrowRight size={10} />
          </Link>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleShareCourse}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                copiedShare
                  ? 'bg-emerald-600 text-white'
                  : 'text-[#0f2547] bg-slate-100 hover:bg-slate-200'
              }`}
            >
              {copiedShare ? <FaCheckCircle size={11} /> : <FaShareAlt size={11} />}
              {copiedShare ? 'Link Copied!' : 'Share'}
            </button>
            <button
              type="button"
              onClick={handlePrintModal}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-[#0f2547] bg-slate-100 hover:bg-slate-200 flex items-center gap-1.5 cursor-pointer"
            >
              <FaPrint size={11} /> Print
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              Close
            </button>
            <Link
              to="/free-counselling"
              onClick={onClose}
              className="bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs uppercase tracking-wider px-5 py-2.5 rounded-xl transition-colors flex items-center gap-1.5"
            >
              Apply For 2027 <FaArrowRight size={11} />
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

const Courses = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStream, setSelectedStream] = useState('All Courses');
  const [selectedLevel, setSelectedLevel] = useState('All Levels');
  const [selectedCollegeId, setSelectedCollegeId] = useState('All');
  const [payAfterVisaOnly, setPayAfterVisaOnly] = useState(false);
  const [activeCourseModal, setActiveCourseModal] = useState(null);

  const allCoursesList = useMemo(() => {
    const list = [];
    const usedSlugs = new Set();

    institutionsData.forEach((college, colIdx) => {
      const collegeShortName = college.name.split('–')[0].trim();
      const collegeSlug = getCollegeSlug(college.name);
      const collegeLogo = getCollegeImage(college, colIdx);

      (college.courses || []).forEach((course, idx) => {
        const formattedTitle = formatCourseTitle(course.title, college.name);
        const level = detectMqfLevel(course);
        const stream = detectStream(course);
        const duration = extractDuration(course, college.name);
        const feeInfo = extractFeeInfo(course, college);

        const baseSlug = getCourseSlug(collegeSlug, formattedTitle);
        let courseSlug = baseSlug;
        if (usedSlugs.has(courseSlug)) {
          courseSlug = `${baseSlug}-${idx}`;
        }
        usedSlugs.add(courseSlug);

        list.push({
          id: `${college.id}-${idx}`,
          course,
          college,
          collegeId: college.id,
          collegeShortName,
          collegeSlug,
          courseSlug,
          collegeLogo,
          formattedTitle,
          level,
          stream,
          duration,
          feeInfo
        });
      });
    });
    return list;
  }, []);

  // Open exact course modal when user visits a shared link (/courses#<courseSlug>)
  useEffect(() => {
    const syncCourseFromHash = () => {
      if (typeof window === 'undefined') return;
      const rawHash = decodeURIComponent(window.location.hash.replace(/^#/, ''))
        .trim()
        .toLowerCase();
      if (!rawHash) return;

      const matched = allCoursesList.find(
        (c) =>
          c.courseSlug.toLowerCase() === rawHash ||
          c.id.toLowerCase() === rawHash
      );
      if (matched) {
        setActiveCourseModal(matched);
      }
    };

    syncCourseFromHash();
    window.addEventListener('hashchange', syncCourseFromHash);
    return () => window.removeEventListener('hashchange', syncCourseFromHash);
  }, [allCoursesList]);

  const handleOpenCourseModal = (item) => {
    setActiveCourseModal(item);
    if (typeof window !== 'undefined' && item?.courseSlug) {
      window.history.replaceState(null, '', `#${item.courseSlug}`);
    }
  };

  const handleCloseCourseModal = () => {
    setActiveCourseModal(null);
    if (typeof window !== 'undefined' && window.location.hash) {
      window.history.replaceState(
        null,
        '',
        `${window.location.pathname}${window.location.search}`
      );
    }
  };

  const filteredCourses = useMemo(() => {
    return allCoursesList.filter((item) => {
      if (selectedStream !== 'All Courses' && item.stream !== selectedStream) {
        return false;
      }
      if (selectedLevel !== 'All Levels' && item.level !== selectedLevel) {
        return false;
      }
      if (selectedCollegeId !== 'All' && item.collegeId !== selectedCollegeId) {
        return false;
      }
      if (payAfterVisaOnly && !item.feeInfo.payAfterVisa) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const hay = `${item.formattedTitle} ${item.collegeShortName} ${item.college.location} ${
          item.course.overview || ''
        } ${item.stream} ${item.level} ${(item.course.modules || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allCoursesList, selectedStream, selectedLevel, selectedCollegeId, payAfterVisaOnly, searchQuery]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedStream('All Courses');
    setSelectedLevel('All Levels');
    setSelectedCollegeId('All');
    setPayAfterVisaOnly(false);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] font-sans">
      <SEO
        title="Study Abroad Courses for Indian Students | The Raptor Academics"
        description="Explore nursing, business, IT, hospitality and management courses abroad. Get expert guidance on course selection, university admissions and applications."
      />

      <div id="courses-page-content">
        <Navbar />

        <section className="relative pt-36 pb-20 md:pt-44 md:pb-24 bg-[#0b1930] text-white overflow-hidden px-4 md:px-10">
          <div className="absolute -top-24 right-1/4 w-[480px] h-[480px] bg-red-600/20 rounded-full blur-[150px] pointer-events-none" />

          <div className="max-w-7xl mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-8 space-y-5">
              <div className="inline-flex items-center gap-2 bg-red-600/20 border border-red-500/40 px-4 py-1.5 rounded-full">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                <span className="text-red-300 font-extrabold uppercase tracking-widest text-xs">
                  2027 Malta Study Directory • {allCoursesList.length}+ Programmes
                </span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black leading-[1.08] tracking-tight">
                Find Your <span className="text-red-500">Malta Course</span> &amp; Degree Pathway
              </h1>

              <p className="text-blue-100/85 text-base md:text-lg max-w-2xl leading-relaxed">
                Browse every accredited diploma, bachelor’s, master’s, and MBA programme across {institutionsData.length} MFHEA-licensed Malta institutions—filter by stream, MQF level, college, or Pay-After-Visa options.
              </p>
            </div>

            <div className="lg:col-span-4">
              <div className="bg-white/10 backdrop-blur-xl border border-white/15 rounded-3xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-red-400">
                    Live Directory Stats
                  </span>
                  <FaGraduationCap className="text-white" size={20} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-[#0b1930]/75 p-4 rounded-2xl border border-white/10">
                    <p className="text-2xl font-black text-white">{allCoursesList.length}</p>
                    <p className="text-[11px] text-blue-200/80">Total Courses</p>
                  </div>
                  <div className="bg-[#0b1930]/75 p-4 rounded-2xl border border-white/10">
                    <p className="text-2xl font-black text-red-400">{institutionsData.length}</p>
                    <p className="text-[11px] text-blue-200/80">Partner Colleges</p>
                  </div>
                </div>
                <p className="text-xs text-emerald-300 font-bold flex items-center gap-2">
                  <FaCheckCircle /> 10th / 12th Pass &amp; Gap Friendly • 2027 Intakes
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 md:px-10 -mt-10 relative z-20">
          <div className="bg-white rounded-3xl p-5 md:p-7 shadow-xl border border-slate-200/90 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-center">
              <div className="md:col-span-6 relative">
                <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search course, college, city, or module (e.g. Nursing, MBA, AI, Logistics)..."
                  className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-[#0f2547] focus:outline-none text-sm font-medium text-[#0f2547]"
                />
              </div>

              <div className="md:col-span-4">
                <select
                  value={selectedCollegeId}
                  onChange={(e) => setSelectedCollegeId(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-[#0f2547] focus:outline-none text-sm font-bold text-[#0f2547] cursor-pointer"
                >
                  <option value="All">All Partner Colleges ({institutionsData.length})</option>
                  {institutionsData.map((col) => (
                    <option key={col.id} value={col.id}>
                      {col.name.split('–')[0].trim()}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <button
                  type="button"
                  onClick={() => setPayAfterVisaOnly((prev) => !prev)}
                  className={`w-full py-3 px-4 rounded-2xl text-xs font-extrabold border transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    payAfterVisaOnly
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                      : 'bg-slate-50 text-[#0f2547] border-slate-200 hover:border-emerald-500'
                  }`}
                >
                  <FaCheckCircle size={12} /> Pay After Visa
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mr-1 flex items-center gap-1">
                <FaFilter size={10} /> Stream:
              </span>
              {STREAM_FILTERS.map((stream) => (
                <button
                  key={stream}
                  type="button"
                  onClick={() => setSelectedStream(stream)}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    selectedStream === stream
                      ? 'bg-[#0f2547] text-white shadow-sm'
                      : 'bg-slate-100 text-slate-700 hover:bg-red-50 hover:text-red-600'
                  }`}
                >
                  {stream}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mr-1">
                  MQF Level:
                </span>
                {LEVEL_FILTERS.map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setSelectedLevel(lvl)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      selectedLevel === lvl
                        ? 'bg-red-600 text-white border-red-600'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3 text-xs font-bold text-slate-500">
                <span>
                  Showing <strong className="text-[#0f2547]">{filteredCourses.length}</strong> courses
                </span>
                {(searchQuery ||
                  selectedStream !== 'All Courses' ||
                  selectedLevel !== 'All Levels' ||
                  selectedCollegeId !== 'All' ||
                  payAfterVisaOnly) && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="text-red-600 hover:underline font-extrabold cursor-pointer"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 md:px-10 py-14">
          {filteredCourses.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 space-y-4">
              <p className="text-lg font-extrabold text-[#0f2547]">
                No matching courses found for your filter criteria.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs uppercase tracking-wider px-6 py-3 rounded-xl cursor-pointer"
              >
                Show All Courses
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-7">
              {filteredCourses.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className="bg-white rounded-3xl border border-slate-200/90 hover:border-[#0f2547]/40 p-6 shadow-xs hover:shadow-xl transition-all flex flex-col justify-between group"
                >
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="bg-blue-50 text-[#0f2547] border border-blue-200 text-[11px] font-extrabold px-3 py-1 rounded-full">
                        MQF/EQF {item.level}
                      </span>
                      <span className="bg-red-50 text-red-600 border border-red-200 text-[11px] font-extrabold px-3 py-1 rounded-full">
                        {item.stream}
                      </span>
                    </div>

                    <h3
                      onClick={() => handleOpenCourseModal(item)}
                      className="text-lg font-extrabold text-[#0f2547] group-hover:text-red-600 transition-colors leading-snug cursor-pointer"
                    >
                      {item.formattedTitle}
                    </h3>

                    <div className="space-y-1.5 text-xs text-slate-600 font-semibold">
                      <p className="flex items-center gap-2 text-[#0f2547] font-bold">
                        <FaUniversity className="text-red-600 shrink-0" size={13} />
                        <span className="truncate">{item.collegeShortName}</span>
                      </p>
                      <p className="flex items-center gap-2 text-slate-500">
                        <FaMapMarkerAlt className="text-slate-400 shrink-0" size={12} />
                        <span className="truncate">{to2027(item.college.location)}</span>
                      </p>
                      <p className="flex items-center gap-2 text-slate-500">
                        <FaClock className="text-slate-400 shrink-0" size={12} />
                        <span>{item.duration}</span>
                      </p>
                    </div>

                    {item.course.overview && (
                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed pt-1">
                        {to2027(item.course.overview)}
                      </p>
                    )}
                  </div>

                  <div className="pt-5 mt-5 border-t border-slate-100 space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                          Tuition Fee
                        </span>
                        <span className="text-base font-black text-red-600">
                          {item.feeInfo.headline}
                        </span>
                      </div>

                      {item.feeInfo.payAfterVisa && (
                        <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-extrabold px-2.5 py-1 rounded-lg">
                          Pay After Visa
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => handleOpenCourseModal(item)}
                        className="flex-1 bg-[#0f2547] hover:bg-red-600 text-white font-extrabold text-xs py-2.5 px-4 rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        Syllabus &amp; Details <FaArrowRight size={10} />
                      </button>

                      <Link
                        to={`/institutions#${item.collegeSlug}`}
                        className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0f2547] text-xs font-extrabold transition-colors"
                      >
                        College
                      </Link>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </section>

        <section className="max-w-7xl mx-auto px-4 md:px-10 pb-20">
          <div className="bg-[#0f2547] text-white rounded-3xl p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
            <div className="space-y-1.5">
              <span className="text-xs font-extrabold uppercase tracking-widest text-red-400 flex items-center gap-1.5">
                <FaStar size={12} /> Need Help Picking The Right Course?
              </span>
              <h2 className="text-2xl md:text-3xl font-black">
                Talk To Our 2027 Malta Admissions Team in Jaipur
              </h2>
              <p className="text-sm text-blue-100/80">
                Free profile evaluation for 10th/12th pass, graduates, nursing &amp; hospitality candidates.
              </p>
            </div>
            <Link
              to="/free-counselling"
              className="bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs md:text-sm uppercase tracking-wider px-7 py-4 rounded-2xl shadow-lg transition-colors shrink-0 flex items-center gap-2"
            >
              Book Free Counselling <FaArrowRight size={12} />
            </Link>
          </div>
        </section>

        <Footer />
      </div>

      <AnimatePresence>
        {activeCourseModal && (
          <CourseDetailModal
            item={activeCourseModal}
            allCoursesList={allCoursesList}
            onSelectCourse={(nextItem) => handleOpenCourseModal(nextItem)}
            onClose={handleCloseCourseModal}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default Courses;