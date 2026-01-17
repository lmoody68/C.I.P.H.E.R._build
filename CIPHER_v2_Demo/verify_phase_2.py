"""
Phase 2 Completion Verification Script
Comprehensive validation of all Phase 2 features
"""

import sys
import os

def print_section(title):
    """Print formatted section header."""
    print(f"\n{'='*70}")
    print(f"{title:^70}")
    print(f"{'='*70}\n")

def check_imports():
    """Verify all imports work correctly."""
    print_section("1. IMPORT VERIFICATION")
    
    try:
        from modules.job_intelligence import (
            JobScraperOrchestrator,
            SkillsGapAnalyzer,
            SiteLearner,
            UniversalParser,
            StaticScraper,
            DataNormalizer
        )
        print("✅ All main module imports successful")
        
        from modules.job_intelligence.static_scraper import (
            IndeedScraper,
            DiceScraper,
            ZipRecruiterScraper
        )
        print("✅ All scraper imports successful")
        
        from modules.job_intelligence.skills_gap_analyzer import (
            SkillsGapAnalyzer,
            create_sample_resume
        )
        print("✅ Skills gap analyzer imports successful")
        
        return True
    except ImportError as e:
        print(f"❌ Import error: {e}")
        return False

def check_scraper_functionality():
    """Verify scrapers work correctly."""
    print_section("2. SCRAPER FUNCTIONALITY")
    
    try:
        from modules.job_intelligence import JobScraperOrchestrator
        
        orchestrator = JobScraperOrchestrator()
        
        # Test Indeed
        print("Testing Indeed.com scraper...")
        indeed_jobs = orchestrator.scrape_jobs('indeed.com', 'python developer', 'remote', max_results=5)
        print(f"  ✅ Indeed returned {len(indeed_jobs)} jobs")
        
        # Test Dice
        print("Testing Dice.com scraper...")
        dice_jobs = orchestrator.scrape_jobs('dice.com', 'devops', 'remote', max_results=5)
        print(f"  ✅ Dice returned {len(dice_jobs)} jobs")
        
        # Test ZipRecruiter
        print("Testing ZipRecruiter.com scraper...")
        zip_jobs = orchestrator.scrape_jobs('ziprecruiter.com', 'developer', 'remote', max_results=5)
        print(f"  ✅ ZipRecruiter returned {len(zip_jobs)} jobs")
        
        return True
    except Exception as e:
        print(f"❌ Scraper error: {e}")
        return False

def check_skills_gap_analyzer():
    """Verify skills gap analyzer works correctly."""
    print_section("3. SKILLS GAP ANALYZER FUNCTIONALITY")
    
    try:
        from modules.job_intelligence import SkillsGapAnalyzer
        from modules.job_intelligence.skills_gap_analyzer import create_sample_resume
        
        analyzer = SkillsGapAnalyzer()
        
        # Get sample resume
        resume = create_sample_resume()
        print(f"✅ Sample resume loaded ({len(resume)} characters)")
        
        # Extract skills
        skills = analyzer.extract_resume_skills(resume)
        print(f"✅ Extracted {len(skills)} skills from resume")
        
        # Create sample jobs
        jobs = [
            {
                'title': 'Senior Python Developer',
                'company': 'TechCorp',
                'location': 'Remote',
                'salary': '$120,000 - $150,000',
                'skills': ['python', 'aws', 'kubernetes', 'docker']
            },
            {
                'title': 'DevOps Engineer',
                'company': 'CloudCo',
                'location': 'Remote',
                'salary': '$110,000 - $145,000',
                'skills': ['devops', 'kubernetes', 'terraform', 'aws']
            }
        ]
        
        # Analyze job market
        market_skills = analyzer.analyze_job_market(jobs)
        print(f"✅ Identified {len(market_skills)} skills in market")
        
        # Calculate salary impact
        salary_impact = analyzer.calculate_salary_impact(jobs)
        print(f"✅ Calculated salary impact for {len(salary_impact)} skills")
        
        # Perform gap analysis
        results = analyzer.analyze_gaps()
        print(f"✅ Gap analysis complete (coverage: {results['user_covered_percentage']:.1f}%)")
        
        # Generate report
        report = analyzer.generate_report()
        print(f"✅ Report generated ({len(report)} characters)")
        
        # Get recommendations
        recommendations = analyzer.get_recommendations()
        print(f"✅ Generated {len(recommendations)} recommendations")
        
        return True
    except Exception as e:
        print(f"❌ Skills gap analyzer error: {e}")
        return False

def check_orchestrator_integration():
    """Verify orchestrator integration with skills gap analyzer."""
    print_section("4. ORCHESTRATOR INTEGRATION")
    
    try:
        from modules.job_intelligence import JobScraperOrchestrator
        from modules.job_intelligence.skills_gap_analyzer import create_sample_resume
        
        orchestrator = JobScraperOrchestrator()
        resume = create_sample_resume()
        
        # Scrape jobs
        jobs = orchestrator.scrape_jobs('dice.com', 'engineer', 'remote', max_results=3)
        print(f"✅ Scraped {len(jobs)} jobs via orchestrator")
        
        if jobs:
            # Analyze skills gap
            results = orchestrator.analyze_skills_gap(resume, jobs)
            print(f"✅ Skills gap analysis via orchestrator complete")
            
            # Get report
            report = orchestrator.get_skills_gap_report()
            print(f"✅ Report retrieved from orchestrator")
            
            # Get recommendations
            recommendations = orchestrator.get_skills_recommendations()
            print(f"✅ Recommendations retrieved ({len(recommendations)} items)")
        
        return True
    except Exception as e:
        print(f"❌ Orchestrator integration error: {e}")
        return False

def check_cipher_demo_integration():
    """Verify cipher_demo.py integration."""
    print_section("5. CIPHER_DEMO.PY INTEGRATION")
    
    try:
        # Check if analyze_skills_gap function exists
        import cipher_demo
        
        if hasattr(cipher_demo, 'analyze_skills_gap'):
            print("✅ analyze_skills_gap() function found in cipher_demo.py")
        else:
            print("❌ analyze_skills_gap() function NOT found in cipher_demo.py")
            return False
        
        if hasattr(cipher_demo, 'scrape_jobs'):
            print("✅ scrape_jobs() function found in cipher_demo.py")
        else:
            print("❌ scrape_jobs() function NOT found in cipher_demo.py")
            return False
        
        # Check main_menu function
        if hasattr(cipher_demo, 'main_menu'):
            print("✅ main_menu() function found in cipher_demo.py")
        else:
            print("❌ main_menu() function NOT found in cipher_demo.py")
            return False
        
        return True
    except Exception as e:
        print(f"❌ Cipher demo integration error: {e}")
        return False

def check_files_exist():
    """Verify all new files exist."""
    print_section("6. FILE EXISTENCE CHECK")
    
    required_files = [
        "modules/job_intelligence/skills_gap_analyzer.py",
        "test_skills_gap.py",
        "PHASE_2_COMPLETION.md"
    ]
    
    all_exist = True
    for filepath in required_files:
        if os.path.exists(filepath):
            size = os.path.getsize(filepath)
            print(f"✅ {filepath} ({size} bytes)")
        else:
            print(f"❌ {filepath} NOT FOUND")
            all_exist = False
    
    return all_exist

def check_code_quality():
    """Verify code quality."""
    print_section("7. CODE QUALITY CHECK")
    
    try:
        import py_compile
        
        files_to_check = [
            "modules/job_intelligence/skills_gap_analyzer.py",
            "modules/job_intelligence/static_scraper.py",
            "modules/job_intelligence/orchestrator.py",
            "modules/job_intelligence/__init__.py",
            "cipher_demo.py"
        ]
        
        all_valid = True
        for filepath in files_to_check:
            try:
                py_compile.compile(filepath, doraise=True)
                print(f"✅ {filepath} - syntax OK")
            except py_compile.PyCompileError as e:
                print(f"❌ {filepath} - syntax error: {e}")
                all_valid = False
        
        return all_valid
    except Exception as e:
        print(f"❌ Code quality check error: {e}")
        return False

def main():
    """Run all verification checks."""
    print_section("PHASE 2 COMPLETION VERIFICATION")
    
    checks = [
        ("Import Verification", check_imports),
        ("File Existence", check_files_exist),
        ("Code Quality", check_code_quality),
        ("Scraper Functionality", check_scraper_functionality),
        ("Skills Gap Analyzer", check_skills_gap_analyzer),
        ("Orchestrator Integration", check_orchestrator_integration),
        ("Cipher Demo Integration", check_cipher_demo_integration),
    ]
    
    results = []
    for check_name, check_func in checks:
        try:
            result = check_func()
            results.append((check_name, result))
        except Exception as e:
            print(f"Unexpected error in {check_name}: {e}")
            results.append((check_name, False))
    
    # Summary
    print_section("VERIFICATION SUMMARY")
    
    passed = sum(1 for _, result in results if result)
    total = len(results)
    
    for check_name, result in results:
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{check_name:40} {status}")
    
    print(f"\n{'='*70}")
    print(f"TOTAL: {passed}/{total} checks passed")
    print(f"{'='*70}")
    
    if passed == total:
        print("\n🎉 PHASE 2 COMPLETION VERIFIED - ALL CHECKS PASSING 🎉\n")
        return 0
    else:
        print(f"\n⚠️  {total - passed} check(s) failed - review errors above\n")
        return 1

if __name__ == '__main__':
    sys.exit(main())
