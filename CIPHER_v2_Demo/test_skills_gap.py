"""Test Skills Gap Analyzer functionality"""

from modules.job_intelligence import JobScraperOrchestrator, SkillsGapAnalyzer
from modules.job_intelligence.skills_gap_analyzer import create_sample_resume


def test_skills_gap_analyzer():
    """Test the skills gap analyzer with sample data."""
    print("\n" + "="*70)
    print("TESTING SKILLS GAP ANALYZER")
    print("="*70)
    
    # Create analyzer
    analyzer = SkillsGapAnalyzer()
    
    # Get sample resume
    resume = create_sample_resume()
    print("\n1. Sample Resume Preview:")
    print("-" * 70)
    print(resume[:500] + "...")
    
    # Extract skills from resume
    resume_skills = analyzer.extract_resume_skills(resume)
    print(f"\n2. Extracted {len(resume_skills)} skills from resume:")
    print(f"   {sorted(resume_skills)[:10]}")
    
    # Create mock job data
    sample_jobs = [
        {
            'title': 'Senior Python Developer',
            'company': 'TechCorp',
            'location': 'Remote',
            'salary': '$120,000 - $150,000',
            'skills': ['python', 'aws', 'kubernetes', 'docker', 'ci/cd']
        },
        {
            'title': 'Cloud Architect',
            'company': 'CloudCo',
            'location': 'Remote',
            'salary': '$140,000 - $180,000',
            'skills': ['aws', 'architecture', 'terraform', 'devops']
        },
        {
            'title': 'Data Scientist',
            'company': 'DataWorks',
            'location': 'Remote',
            'salary': '$100,000 - $140,000',
            'skills': ['python', 'machine learning', 'tensorflow', 'sql']
        },
        {
            'title': 'DevOps Engineer',
            'company': 'DevOpsInc',
            'location': 'Remote',
            'salary': '$110,000 - $145,000',
            'skills': ['devops', 'kubernetes', 'docker', 'aws', 'ci/cd']
        },
        {
            'title': 'Full Stack Developer',
            'company': 'WebCo',
            'location': 'Remote',
            'salary': '$90,000 - $130,000',
            'skills': ['javascript', 'react', 'nodejs', 'sql']
        },
    ]
    
    # Analyze job market
    market_skills = analyzer.analyze_job_market(sample_jobs)
    print(f"\n3. Identified {len(market_skills)} skills in job market")
    print(f"   Top 5: {sorted(market_skills.items(), key=lambda x: x[1], reverse=True)[:5]}")
    
    # Calculate salary impact
    salary_impact = analyzer.calculate_salary_impact(sample_jobs)
    print(f"\n4. Calculated salary impact for {len(salary_impact)} skills")
    top_salary_skills = sorted(salary_impact.items(), key=lambda x: x[1], reverse=True)[:3]
    for skill, avg_salary in top_salary_skills:
        print(f"   {skill}: ${avg_salary:,.0f} avg")
    
    # Perform gap analysis
    results = analyzer.analyze_gaps()
    print(f"\n5. Gap Analysis Results:")
    print(f"   User skill coverage: {results['user_covered_percentage']:.1f}%")
    print(f"   Skills matched: {results['total_transferable']}")
    print(f"   Skills missing: {results['total_missing']}")
    
    if results['missing_skills']:
        print(f"\n6. Top 5 Missing Skills (Highest Demand):")
        for i, skill_info in enumerate(results['missing_skills'][:5], 1):
            print(f"   {i}. {skill_info['skill'].upper():20} | Demand: {skill_info['demand']:2} | "
                  f"Avg Salary: ${skill_info['avg_salary']:>10,.0f}")
    
    if results['transferable_skills']:
        print(f"\n7. Top 5 Transferable Skills (You Have & Market Wants):")
        for i, skill_info in enumerate(results['transferable_skills'][:5], 1):
            print(f"   {i}. {skill_info['skill'].upper():20} | Demand: {skill_info['demand']:2} | "
                  f"Avg Salary: ${skill_info['avg_salary']:>10,.0f}")
    
    # Generate report
    print(f"\n8. Full Report Preview:")
    print("-" * 70)
    report = analyzer.generate_report()
    # Print first 800 chars of report
    print(report[:800] + "\n...")
    
    # Get recommendations
    print(f"\n9. Recommendations:")
    recommendations = analyzer.get_recommendations()
    for i, rec in enumerate(recommendations, 1):
        print(f"   {i}. {rec}")
    
    print("\n" + "="*70)
    print("✓ SKILLS GAP ANALYZER TEST COMPLETE")
    print("="*70 + "\n")


def test_orchestrator_integration():
    """Test integration with orchestrator."""
    print("\n" + "="*70)
    print("TESTING ORCHESTRATOR INTEGRATION")
    print("="*70)
    
    orchestrator = JobScraperOrchestrator()
    
    # Scrape some jobs
    print("\n1. Scraping jobs from Dice...")
    dice_jobs = orchestrator.scrape_jobs('dice.com', 'devops', 'remote', max_results=5)
    print(f"   Found {len(dice_jobs)} jobs")
    if dice_jobs:
        print(f"   Sample: {dice_jobs[0]['title']}")
    
    print("\n2. Scraping jobs from ZipRecruiter...")
    zip_jobs = orchestrator.scrape_jobs('ziprecruiter.com', 'developer', 'remote', max_results=5)
    print(f"   Found {len(zip_jobs)} jobs")
    if zip_jobs:
        print(f"   Sample: {zip_jobs[0]['title']}")
    
    # Combine jobs
    all_jobs = dice_jobs + zip_jobs
    
    if all_jobs:
        print(f"\n3. Performing skills gap analysis with {len(all_jobs)} jobs...")
        resume = create_sample_resume()
        results = orchestrator.analyze_skills_gap(resume, all_jobs)
        
        print(f"   Coverage: {results['user_covered_percentage']:.1f}%")
        print(f"   Missing skills: {results['total_missing']}")
        
        print("\n4. Getting formatted report...")
        report = orchestrator.get_skills_gap_report()
        print("   Report generated successfully ✓")
        
        print("\n5. Getting recommendations...")
        recommendations = orchestrator.get_skills_recommendations()
        print(f"   Generated {len(recommendations)} recommendations ✓")
    
    print("\n" + "="*70)
    print("✓ ORCHESTRATOR INTEGRATION TEST COMPLETE")
    print("="*70 + "\n")


if __name__ == '__main__':
    test_skills_gap_analyzer()
    test_orchestrator_integration()
    print("\n✓✓✓ ALL TESTS PASSED ✓✓✓\n")
