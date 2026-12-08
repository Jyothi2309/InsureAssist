/**
 * Recommendation Engine — Phase 6: Personalized Policy Recommendations
 * 
 * Generates transparent, deterministic policy recommendations based strictly on
 * available user profile information (category interest, existing policy holdings,
 * recorded family/crop details). No invented data, no external AI APIs.
 */

export function generateRecommendations(user, cataloguePolicies = []) {
  if (!user || !Array.isArray(cataloguePolicies)) {
    return [];
  }

  const userCategory = user.categoryInterest || 'both';
  const existingPolicies = Array.isArray(user.existingPolicies) ? user.existingPolicies : [];
  const selectedPolicies = Array.isArray(user.selectedPolicies) ? user.selectedPolicies : [];

  // Set of policyIds already selected by this user
  const selectedPolicyIdSet = new Set(selectedPolicies.map((p) => p.policyId));

  // Determine existing policy footprints
  const hasExistingHealth = existingPolicies.some((p) => p.category === 'health');
  const hasExistingAgri = existingPolicies.some((p) => p.category === 'agriculture');

  const healthPoliciesCount = existingPolicies.filter((p) => p.category === 'health').length;
  const agriPoliciesCount = existingPolicies.filter((p) => p.category === 'agriculture').length;

  const recommendations = [];

  for (const policy of cataloguePolicies) {
    const isHealthPolicy = policy.category === 'health';
    const isAgriPolicy = policy.category === 'agriculture';

    let score = 50;
    const reasons = [];
    let badge = 'Recommended'; // 'Strong Match' | 'Recommended' | 'Explore Fit'

    // 1. CATEGORY INTEREST ALIGNMENT
    if (userCategory === 'both') {
      score += 20;
      reasons.push(`Matches your broad interest in both Health and Agricultural security.`);
    } else if (userCategory === policy.category) {
      score += 30;
      reasons.push(`Directly matches your primary interest in ${isHealthPolicy ? 'Health' : 'Agricultural'} Insurance.`);
    } else {
      // User registered for one category, this policy is the other
      score -= 20;
      reasons.push(
        `Offered for discovery as an additional protection pillar beyond your primary ${userCategory} focus.`
      );
    }

    // 2. EXISTING POLICY HOLDINGS & GAP ANALYSIS
    if (isHealthPolicy) {
      if (!hasExistingHealth) {
        score += 25;
        reasons.push(
          'You currently have no health insurance safety net recorded in your profile.'
        );
      } else {
        reasons.push(
          `You already hold ${healthPoliciesCount} health policy. Consider evaluating complementary coverage packages or benchmark terms.`
        );
      }

      // Scheme-specific nuance based on policy features
      if (policy.policyId === 'pmjay') {
        if (!hasExistingHealth) {
          score += 15;
          badge = 'Strong Match';
          reasons.push(
            'Provides up to ₹5,00,000 cashless secondary and tertiary hospital care per family with zero waiting periods for eligible households.'
          );
        } else {
          score += 5;
          badge = 'Explore Fit';
          reasons.push(
            'Government public assurance scheme — check whether your household is eligible under the SECC / Ayushman registry.'
          );
        }
      } else if (policy.policyId === 'arogya-sanjeevani') {
        if (!hasExistingHealth) {
          score += 20;
          badge = 'Strong Match';
          reasons.push(
            'Standard IRDAI retail health policy with transparent terms, clear room-rent caps (2%), and no hidden clauses.'
          );
        } else {
          score += 10;
          badge = 'Recommended';
          reasons.push(
            'Ideal standard benchmark to compare coverage limits, waiting periods, and room rent caps against your current policy.'
          );
        }
      } else if (policy.policyId === 'senior-citizen-care') {
        score += 5;
        badge = 'Explore Fit';
        reasons.push(
          'Tailored for senior citizens (ages 60–80) with specific pre-existing illness coverage and guaranteed renewal provisions.'
        );
      }
    } else if (isAgriPolicy) {
      if (!hasExistingAgri) {
        score += 25;
        reasons.push(
          'You do not currently have an agricultural or crop risk protection policy recorded.'
        );
      } else {
        reasons.push(
          `You have ${agriPoliciesCount} recorded agricultural policy. Useful for seasonal diversification or weather-index comparison.`
        );
      }

      // Scheme-specific nuance based on agricultural features
      if (policy.policyId === 'pmfby') {
        if (!hasExistingAgri) {
          score += 20;
          badge = 'Strong Match';
          reasons.push(
            'National yield protection scheme covering prevented sowing, standing crop losses, and 72-hour localized post-harvest calamities at subsidized farmer rates (1.5%–2.0%).'
          );
        } else {
          score += 10;
          badge = 'Recommended';
          reasons.push(
            'National benchmark for Kharif and Rabi notified crop coverage and government premium subsidies.'
          );
        }
      } else if (policy.policyId === 'rwbcis') {
        score += 15;
        badge = 'Recommended';
        reasons.push(
          'Weather-based index scheme triggering automated payouts based on deficit rainfall, extreme temperature, or frost without waiting for crop-cutting surveys.'
        );
      } else if (policy.policyId === 'aic-horticulture') {
        score += 10;
        badge = 'Explore Fit';
        reasons.push(
          'Specialized perennial orchard coverage protecting high-value fruit trees and plantation crops against cyclonic storm and hailstorm damage.'
        );
      }
    }

    // Determine final badge from score
    if (score >= 85) {
      badge = 'Strong Match';
    } else if (score >= 65) {
      badge = 'Recommended';
    } else {
      badge = 'Explore Fit';
    }

    const isAlreadySelected = selectedPolicyIdSet.has(policy.policyId);

    recommendations.push({
      policyId: policy.policyId,
      _id: policy._id,
      title: policy.title,
      shortName: policy.shortName,
      category: policy.category,
      schemeType: policy.schemeType,
      providerName: policy.providerName,
      description: policy.description,
      coverageAmount: policy.coverageAmount,
      premium: policy.premium,
      premiumFrequency: policy.premiumFrequency,
      keyFeatures: Array.isArray(policy.keyFeatures) ? policy.keyFeatures.slice(0, 3) : [],
      matchScore: Math.min(100, Math.max(10, score)),
      suitabilityBadge: badge,
      reasons,
      isAlreadySelected,
      disclaimer:
        'Preliminary guidance based on your profile and documented scheme criteria. Does not guarantee insurance enrollment or underwriting approval.',
    });
  }

  // Sort by match score descending
  recommendations.sort((a, b) => b.matchScore - a.matchScore);

  return recommendations;
}
