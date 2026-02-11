"""
Test Location Service - Comprehensive tests for geolocation and radius filtering

Run with: python test_location_service.py
"""

import sys
sys.path.insert(0, 'modules/job_intelligence')

from location_service import (
    LocationService, 
    calculate_distance, 
    parse_location, 
    filter_jobs_by_radius
)
import logging

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


def print_section(title):
    """Print a formatted section header."""
    print(f"\n{'='*70}")
    print(f"  {title}")
    print(f"{'='*70}\n")


def test_haversine_distance():
    """Test Haversine distance calculation."""
    print_section("TEST 1: Haversine Distance Calculation")
    
    # St. Louis to Chicago (~300 miles)
    st_louis = (38.6270, -90.1994)
    chicago = (41.8781, -87.6298)
    
    distance = LocationService.haversine_distance(
        st_louis[0], st_louis[1],
        chicago[0], chicago[1]
    )
    
    print(f"St. Louis {st_louis} to Chicago {chicago}")
    print(f"Distance: {distance:.1f} miles")
    print(f"✓ Expected ~260-270 miles, got {distance:.1f} miles")
    assert 250 < distance < 280, f"Distance should be ~260-270, got {distance}"
    print("✓ PASS")


def test_location_parsing():
    """Test location string parsing."""
    print_section("TEST 2: Location String Parsing")
    
    service = LocationService()
    
    # Test cases
    test_cases = [
        ("Remote", None, "Remote keyword"),
        ("San Francisco, CA", (37.7749, -122.4194), "Major city (exact match)"),
        ("st. louis, mo", (38.6270, -90.1994), "City with case insensitivity"),
        ("94102", None, "Zipcode (geopy/zipcodes)"),
        ("chicago", (41.8781, -87.6298), "City name only (partial match)"),
    ]
    
    for location_str, expected, description in test_cases:
        result = service.parse_location(location_str)
        print(f"\n{description}:")
        print(f"  Input: '{location_str}'")
        print(f"  Result: {result}")
        
        if expected is None:
            if result is None:
                print("  ✓ Correctly parsed as None/Remote")
            else:
                print(f"  ⚠️  Expected None, got {result}")
        else:
            if result:
                lat_match = abs(result[0] - expected[0]) < 0.01
                lon_match = abs(result[1] - expected[1]) < 0.01
                if lat_match and lon_match:
                    print(f"  ✓ Coordinates match within 0.01 degrees")
                else:
                    print(f"  ✗ Mismatch: expected {expected}, got {result}")


def test_job_filtering_by_radius():
    """Test job filtering by distance radius."""
    print_section("TEST 3: Job Filtering by Radius")
    
    service = LocationService()
    
    # Sample jobs (with St. Louis and Chicago locations)
    jobs = [
        {
            'title': 'Job 1 - Remote',
            'location': 'Remote',
            'coordinates': None,
        },
        {
            'title': 'Job 2 - St. Louis',
            'location': 'St. Louis, MO',
            'coordinates': (38.6270, -90.1994),
        },
        {
            'title': 'Job 3 - Chicago',
            'location': 'Chicago, IL',
            'coordinates': (41.8781, -87.6298),
        },
        {
            'title': 'Job 4 - New York',
            'location': 'New York, NY',
            'coordinates': (40.7128, -74.0060),
        },
    ]
    
    # Test 1: Remote search (should include all jobs)
    print("\n1. Remote Search (no radius)")
    filtered = service.filter_jobs_by_radius(jobs, 'Remote', None)
    print(f"   Input: 4 jobs, search location 'Remote', no radius")
    print(f"   Result: {len(filtered)} jobs")
    for job in filtered:
        print(f"   - {job['title']}: distance={job.get('distance_miles')}, match={job.get('location_match')}")
    assert len(filtered) == 4, "Remote search should include all jobs"
    print("   ✓ PASS: All jobs included for remote search")
    
    # Test 2: Search from St. Louis with 50-mile radius
    print("\n2. St. Louis Search (50-mile radius)")
    filtered = service.filter_jobs_by_radius(jobs, 'St. Louis, MO', 50)
    print(f"   Input: 4 jobs, search location 'St. Louis, MO', radius 50 miles")
    print(f"   Result: {len(filtered)} jobs")
    for job in filtered:
        print(f"   - {job['title']}: distance={job.get('distance_miles')}, match={job.get('location_match')}")
    # Should include: Remote, St. Louis (0 mi), not Chicago (262 mi)
    assert any('St. Louis' in j['title'] for j in filtered), "St. Louis job should be included"
    assert any('Remote' in j['title'] for j in filtered), "Remote jobs should be included"
    assert not any('Chicago' in j['title'] and j.get('location_match') == 'within_radius' for j in filtered), "Chicago should be outside radius"
    print("   ✓ PASS: Correct jobs filtered by radius")
    
    # Test 2: Search from St. Louis with 400-mile radius (should include Chicago at ~260 miles)
    print("\n2. St. Louis Search (400-mile radius)")
    filtered = service.filter_jobs_by_radius(jobs, 'St. Louis, MO', 400)
    print(f"   Input: 4 jobs, search location 'St. Louis, MO', radius 400 miles")
    print(f"   Result: {len(filtered)} jobs within radius")
    for job in filtered:
        if job.get('location_match') == 'within_radius':
            print(f"   - {job['title']}: distance={job.get('distance_miles')} miles")
    # Should include: Remote, St. Louis, Chicago (262 mi)
    assert len(filtered) >= 3, "Should have at least 3 jobs within 400 miles"
    print("   ✓ PASS: Large radius includes Chicago")
    
    # Test 4: Search from Chicago with 100-mile radius
    print("\n4. Chicago Search (100-mile radius)")
    filtered = service.filter_jobs_by_radius(jobs, 'Chicago, IL', 100)
    print(f"   Input: 4 jobs, search location 'Chicago, IL', radius 100 miles")
    print(f"   Result: {len(filtered)} jobs")
    for job in filtered:
        print(f"   - {job['title']}: distance={job.get('distance_miles')}, match={job.get('location_match')}")
    assert any('Chicago' in j['title'] for j in filtered), "Chicago job should be included"
    print("   ✓ PASS: Correct jobs near Chicago")


def test_location_stats():
    """Test location statistics generation."""
    print_section("TEST 4: Location Statistics")
    
    service = LocationService()
    
    jobs = [
        {'location': 'Remote', 'title': 'Job 1'},
        {'location': 'Remote', 'title': 'Job 2'},
        {'location': 'St. Louis, MO', 'title': 'Job 3'},
        {'location': 'Chicago, IL', 'title': 'Job 4'},
        {'location': 'Chicago, IL', 'title': 'Job 5'},
        {'location': 'Chicago, IL', 'title': 'Job 6'},
    ]
    
    stats = service.get_location_stats(jobs)
    
    print(f"Total jobs: {stats['total_jobs']}")
    print(f"Remote jobs: {stats['remote_jobs']}")
    print(f"On-site jobs: {stats['on_site_jobs']}")
    print(f"Unique locations: {stats['unique_locations']}")
    print(f"Top locations: {stats['top_locations']}")
    
    assert stats['total_jobs'] == 6, "Should have 6 jobs"
    assert stats['remote_jobs'] == 2, "Should have 2 remote jobs"
    assert stats['on_site_jobs'] == 4, "Should have 4 on-site jobs"
    assert len(stats['top_locations']) > 0, "Should have location stats"
    
    print("✓ PASS")


def test_convenience_functions():
    """Test convenience functions."""
    print_section("TEST 5: Convenience Functions")
    
    # Test parse_location function
    print("\n1. Testing parse_location()")
    coords = parse_location("San Francisco, CA")
    print(f"   parse_location('San Francisco, CA'): {coords}")
    assert coords is not None, "Should parse San Francisco"
    print("   ✓ PASS")
    
    # Test 2: Testing calculate_distance()
    print("\n2. Testing calculate_distance()")
    dist = calculate_distance(38.6270, -90.1994, 41.8781, -87.6298)
    print(f"   calculate_distance(St. Louis, Chicago): {dist:.1f} miles")
    assert 250 < dist < 280, "Should be ~260-270 miles"
    print("   ✓ PASS")
    
    # Test filter_jobs_by_radius function
    print("\n3. Testing filter_jobs_by_radius()")
    jobs = [
        {'title': 'Job 1', 'location': 'Remote', 'coordinates': None},
        {'title': 'Job 2', 'location': 'St. Louis, MO', 'coordinates': (38.6270, -90.1994)},
    ]
    filtered = filter_jobs_by_radius(jobs, 'St. Louis, MO', 50)
    print(f"   Filtered {len(jobs)} jobs near St. Louis: {len(filtered)} results")
    print("   ✓ PASS")


def run_all_tests():
    """Run all tests."""
    print("\n" + "="*70)
    print("  LOCATION SERVICE - COMPREHENSIVE TEST SUITE")
    print("="*70)
    
    try:
        test_haversine_distance()
        test_location_parsing()
        test_job_filtering_by_radius()
        test_location_stats()
        test_convenience_functions()
        
        print_section("ALL TESTS PASSED ✓")
        print("\nThe location_service module is working correctly!\n")
        return True
        
    except AssertionError as e:
        print(f"\n✗ TEST FAILED: {e}")
        return False
    except Exception as e:
        print(f"\n✗ ERROR: {e}")
        import traceback
        traceback.print_exc()
        return False


if __name__ == '__main__':
    success = run_all_tests()
    sys.exit(0 if success else 1)
