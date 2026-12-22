"""
BizRadar Opportunity Intelligence - Automated Tender Synchronizer & Compatibility Matcher
Simulates automated polling of Indian Government Procurement Portals (CPWD, GeM, State PWDs, Indian Railways)
and calculates 0-100% eligibility and match scoring for all registered SaaS business tenants.
"""

import sys
import os
import datetime

# Ensure backend path is on sys.path
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from app.db.session import SessionLocal
from app.models.entities import Business, GovernmentTender, TenderMatch, Notification


NEW_TENDERS_FEED = [
    {
        "tender_id": "CPWD/2026/DEL/7891",
        "title": "Construction of Academic & Hostel Block at IIT Delhi Sonipat Campus",
        "authority": "CPWD",
        "category": "civil_construction",
        "location_state": "Delhi",
        "location_city": "Sonipat / Delhi NCR",
        "estimated_value": 48500000.0,  # 4.85 Cr
        "emd_amount": 970000.0,
        "days_to_deadline": 21,
        "document_summary": "RCC framed structure, seismic zone IV compliant, modular interior fittings, electrical substation and rainwater harvesting system.",
        "eligibility_summary": "CPWD Class I / II composite civil registration, completed 3 similar institutional works exceeding 15 Cr in last 5 years.",
        "portal_url": "https://etenders.gov.in/eprocure/app?page=FrontEndTenderDetails&service=page&t_id=7891",
    },
    {
        "tender_id": "GEM/2026/B/89201",
        "title": "Turnkey Interior Design, Acoustic Paneling & Modular Workstations for SEBI Mumbai",
        "authority": "GeM",
        "category": "interior_renovation",
        "location_state": "Maharashtra",
        "location_city": "Mumbai",
        "estimated_value": 17500000.0,  # 1.75 Cr
        "emd_amount": 350000.0,
        "days_to_deadline": 14,
        "document_summary": "Architectural interior renovation of 22,000 sq ft office space at BKC Mumbai including ergonomic workstations, executive suites, and AV conference rooms.",
        "eligibility_summary": "Established interior design / commercial contracting firm with ISO 9001 certification and audited turnover > 5 Cr.",
        "portal_url": "https://gem.gov.in/bids/direct/GEM2026B89201",
    },
    {
        "tender_id": "BESCOM/ELEC/2026/410",
        "title": "Supply and Installation of 11kV HT Substation, Transformers & Switchgear for Tech Park Bengaluru",
        "authority": "State PWD",
        "category": "electrical_works",
        "location_state": "Karnataka",
        "location_city": "Bengaluru",
        "estimated_value": 26000000.0,  # 2.6 Cr
        "emd_amount": 520000.0,
        "days_to_deadline": 18,
        "document_summary": "Installation of 2 x 1000kVA transformers, vacuum circuit breakers (VCB), LT panels, and underground cable laying across 4 km perimeter.",
        "eligibility_summary": "Class 1 Electrical Contractor license from Karnataka Electrical Inspectorate, valid OEM authorization for switchgear.",
        "portal_url": "https://kppp.karnataka.gov.in/procure/tender/410",
    },
    {
        "tender_id": "IR-NORTH/ENGG/2026/102",
        "title": "Upgradation of Passenger Foot Over-Bridges with Heavy Duty Structural Steel at New Delhi Railway Station",
        "authority": "Indian Railways",
        "category": "civil_construction",
        "location_state": "Delhi",
        "location_city": "New Delhi",
        "estimated_value": 31000000.0,  # 3.1 Cr
        "emd_amount": 620000.0,
        "days_to_deadline": 28,
        "document_summary": "Structural steel fabrication, anti-corrosive epoxy coating, non-slip heavy duty ceramic stair tiling, and illuminated signage gantry.",
        "eligibility_summary": "Railway approved bridge contractor or Category A structural fabrication firm with welding certification.",
        "portal_url": "https://ireps.gov.in/cgi-bin/tender/102",
    },
    {
        "tender_id": "GEM/2026/B/91440",
        "title": "Bulk Supply of BIS-Certified FRLS Copper Cables & Modular Switches for Central Govt Offices",
        "authority": "GeM",
        "category": "material_supply",
        "location_state": "Delhi",
        "location_city": "New Delhi",
        "estimated_value": 8500000.0,  # 85 Lakhs
        "emd_amount": 170000.0,
        "days_to_deadline": 10,
        "document_summary": "Supply of 50,000 meters 1.5 sq mm to 6 sq mm flame retardant low smoke (FRLS) copper wire and 8,000 modular switch-socket units.",
        "eligibility_summary": "Authorized distributor or OEM with ISI/BIS test certificates and GST registration.",
        "portal_url": "https://gem.gov.in/bids/direct/GEM2026B91440",
    }
]


def calculate_match_score(business: Business, tender: GovernmentTender) -> tuple[int, str]:
    """
    Computes business-to-tender compatibility score (0 to 100%) and reasons.
    """
    score = 40  # baseline interest
    reasons = []

    biz_cat = (business.category or "").lower()
    t_cat = (tender.category or "").lower()

    # Category matching
    if biz_cat in ["construction_contractor", "construction"] and t_cat in ["civil_construction", "material_supply"]:
        score += 35
        reasons.append("High domain relevance to construction contractor operations")
    elif biz_cat in ["interior_designer", "interior"] and t_cat in ["interior_renovation", "material_supply"]:
        score += 35
        reasons.append("Strong alignment with interior architecture and commercial fitout specializations")
    elif biz_cat in ["electrical_shop", "wholesaler"] and t_cat in ["electrical_works", "material_supply"]:
        score += 35
        reasons.append("Exact match for electrical equipment distribution and installation capabilities")
    elif t_cat == "material_supply":
        score += 20
        reasons.append("General procurement tender suited for commercial suppliers")

    # Geography / State matching
    biz_state = (business.state or "").lower()
    t_state = (tender.location_state or "").lower()

    if biz_state and t_state and (biz_state in t_state or t_state in biz_state):
        score += 20
        reasons.append(f"Geographic proximity advantage: Registered in {business.state}")
    elif tender.authority in ["GeM", "Indian Railways"]:
        score += 10
        reasons.append("Central agency with nationwide delivery mandate")

    # GSTIN verification check
    if business.gstin:
        score += 5
        reasons.append("Verified 15-digit GSTIN on file satisfies statutory e-procurement qualification")

    final_score = min(score, 98)
    return final_score, "; ".join(reasons)


def sync_government_tenders():
    db = SessionLocal()
    try:
        print("[BizRadar] Starting Opportunity Intelligence Tender Sync...")
        now = datetime.datetime.utcnow()

        tenders_created = 0
        tenders_updated = 0

        for t_data in NEW_TENDERS_FEED:
            deadline = now + datetime.timedelta(days=t_data["days_to_deadline"])
            existing = db.query(GovernmentTender).filter(GovernmentTender.tender_id == t_data["tender_id"]).first()

            if not existing:
                tender = GovernmentTender(
                    tender_id=t_data["tender_id"],
                    title=t_data["title"],
                    authority=t_data["authority"],
                    category=t_data["category"],
                    location_state=t_data["location_state"],
                    location_city=t_data["location_city"],
                    estimated_value=t_data["estimated_value"],
                    emd_amount=t_data["emd_amount"],
                    submission_deadline=deadline,
                    document_summary=t_data["document_summary"],
                    eligibility_summary=t_data["eligibility_summary"],
                    portal_url=t_data["portal_url"],
                    status="active"
                )
                db.add(tender)
                db.flush()
                tenders_created += 1
            else:
                existing.submission_deadline = deadline
                existing.status = "active"
                tenders_updated += 1

        db.commit()
        print(f"[BizRadar] Indexed {tenders_created} new tenders, verified {tenders_updated} active tenders.")

        # Recalculate matches for all businesses
        businesses = db.query(Business).all()
        active_tenders = db.query(GovernmentTender).filter(GovernmentTender.status == "active").all()

        total_matches_evaluated = 0
        notifications_dispatched = 0

        for biz in businesses:
            for tender in active_tenders:
                score, reasons = calculate_match_score(biz, tender)
                total_matches_evaluated += 1

                existing_match = db.query(TenderMatch).filter(
                    TenderMatch.business_id == biz.id,
                    TenderMatch.tender_id == tender.id
                ).first()

                if not existing_match:
                    match = TenderMatch(
                        business_id=biz.id,
                        tender_id=tender.id,
                        match_score=score,
                        match_reasons=reasons,
                        bookmark_status="new"
                    )
                    db.add(match)

                    # Trigger notification if score >= 85%
                    if score >= 85:
                        notif = Notification(
                            business_id=biz.id,
                            title=f"High Match Tender ({score}%): {tender.authority}",
                            message=f"New procurement tender '{tender.title[:60]}...' matches your capability profile.",
                            type="tender_match",
                            link="/opportunities"
                        )
                        db.add(notif)
                        notifications_dispatched += 1
                else:
                    existing_match.match_score = score
                    existing_match.match_reasons = reasons

        db.commit()
        print(f"[BizRadar] Evaluated {total_matches_evaluated} capability matches across {len(businesses)} businesses.")
        print(f"[BizRadar] Dispatched {notifications_dispatched} high-match radar notifications.")
        print("[BizRadar] Opportunity Intelligence Sync Completed Successfully!")

    finally:
        db.close()


if __name__ == "__main__":
    sync_government_tenders()
