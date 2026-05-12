exports.handler = async (event) => {
  try {
    const { url } = JSON.parse(event.body || "{}");
    if (!url) {
      return { statusCode: 400, body: JSON.stringify({ error: "Missing url" }) };
    }

    const apiUrl = `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${encodeURIComponent(url)}&strategy=mobile&category=PERFORMANCE&category=ACCESSIBILITY&category=SEO&locale=en_US`;
    const res = await fetch(apiUrl);
    if (!res.ok) {
      const text = await res.text();
      return { statusCode: res.status, body: JSON.stringify({ error: text || "PageSpeed API error" }) };
    }

    const data = await res.json();
    const result = data?.lighthouseResult;
    if (!result) {
      return { statusCode: 500, body: JSON.stringify({ error: "Missing PageSpeed result" }) };
    }

    const categories = result.categories || {};
    const performanceScore = Math.round((categories.performance?.score ?? 0) * 100);
    const accessibilityScore = Math.round((categories.accessibility?.score ?? 0) * 100);
    const seoScore = Math.round((categories.seo?.score ?? 0) * 100);
    const securityScore = result.audits?.["is-on-https"]?.score === 1 ? 92 : 54;
    const mobileScore = performanceScore;
    const overallScore = Math.round((performanceScore + accessibilityScore + seoScore + securityScore) / 4);

    const auditText = (key) => result.audits?.[key]?.displayValue || "";
    const lcp = auditText("largest-contentful-paint");
    const fcp = auditText("first-contentful-paint");
    const tbt = auditText("total-blocking-time");
    const cls = auditText("cumulative-layout-shift");
    const ttfb = auditText("server-response-time");

    const toIssues = (keys) => keys
      .map((key) => {
        const audit = result.audits?.[key];
        if (!audit || audit.score === 1 || audit.score === null || audit.score === undefined) return null;
        return {
          title: audit.title || key,
          description: (audit.description || audit.helpText || "").replace(/\s+/g, " ").trim(),
          severity: audit.score === 0 ? "critical" : "high",
          fix: audit.displayValue || audit.helpText || "",
          impact: audit.displayValue || "",
        };
      })
      .filter(Boolean);

    const seoIssues = toIssues([
      "document-title",
      "meta-description",
      "http-status-code",
      "viewport",
      "robots-txt",
      "image-alt",
      "link-text"
    ]);

    const performanceIssues = toIssues([
      "first-contentful-paint",
      "largest-contentful-paint",
      "speed-index",
      "total-blocking-time",
      "cumulative-layout-shift",
      "interactive"
    ]);

    const accessibilityIssues = toIssues([
      "color-contrast",
      "label",
      "image-alt",
      "video-caption",
      "aria-allowed-attr",
      "button-name"
    ]);

    const securityIssues = result.audits?.["is-on-https"]?.score !== 1 ? [{
      title: "HTTPS not enforced",
      description: "The page is not served fully over HTTPS, which can expose users to network interception.",
      severity: "critical",
      fix: "Serve the page over HTTPS and redirect HTTP traffic to HTTPS.",
      impact: "High"
    }] : [{
      title: "HTTPS enforced",
      description: "The page is served securely over HTTPS.",
      severity: "low",
      fix: "No action needed.",
      impact: "Low"
    }];

    const quickWins = [];
    if (performanceScore < 90) quickWins.push("Reduce render-blocking resources and optimize images");
    if (accessibilityScore < 90) quickWins.push("Improve color contrast and add missing labels");
    if (seoScore < 90) quickWins.push("Add a descriptive title, meta description, and ensure mobile viewport is set");
    if (result.audits?.["is-on-https"]?.score !== 1) quickWins.push("Enable HTTPS and redirect all HTTP traffic");
    if (quickWins.length === 0) quickWins.push("Your site is well optimized by PageSpeed Insights standards");

    const summary = `PageSpeed Insights scored this page ${performanceScore} for performance, ${accessibilityScore} for accessibility, and ${seoScore} for SEO. The page is ${securityScore >= 90 ? "securely served" : "not fully secure"} over HTTPS.`;
    const aiSummary = `The audit shows a ${performanceScore >= 90 ? "strong" : "moderate"} performance profile with ${accessibilityScore >= 90 ? "good" : "some"} accessibility coverage. SEO is ${seoScore >= 90 ? "solid" : "needing improvement"} and HTTPS ${securityScore >= 90 ? "is correctly configured" : "should be enforced"}.`;

    const audit = {
      overallScore,
      performanceScore,
      seoScore,
      accessibilityScore,
      securityScore,
      mobileScore,
      uiuxScore: Math.round((accessibilityScore + seoScore) / 2),
      lcp,
      cls,
      fcp,
      tbt,
      ttfb,
      summary,
      aiSummary,
      quickWins,
      criticalCount: [...performanceIssues, ...accessibilityIssues, ...seoIssues, ...(securityIssues[0]?.severity === "critical" ? securityIssues : [])].length,
      highCount: 0,
      seoIssues,
      performanceIssues,
      accessibilityIssues,
      securityIssues,
    };

    return { statusCode: 200, body: JSON.stringify({ audit }) };
  } catch (error) {
    return { statusCode: 500, body: JSON.stringify({ error: error.message }) };
  }
};