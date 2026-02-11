# Quick Reference: Location Service Usage

## Import
```python
from modules.job_intelligence.location_service import LocationService
```

## Basic Usage

### 1. Parse a Location
```python
service = LocationService()
coords = service.parse_location("San Francisco, CA")
# (37.7749, -122.4194)
```

### 2. Calculate Distance
```python
distance = LocationService.haversine_distance(
    38.6270, -90.1994,  # St. Louis
    41.8781, -87.6298   # Chicago
)
# 262.3 miles
```

### 3. Filter Jobs by Radius
```python
filtered_jobs = service.filter_jobs_by_radius(
    jobs=job_list,
    search_location="St. Louis, MO",
    radius_miles=50
)
```

## Supported Location Formats

- City, State: `"San Francisco, CA"`
- City only: `"Chicago"` (uses geopy)
- Zipcode: `"94102"`
- Remote: `"Remote"` (returns None)

## Job Requirements

Each job dict should have:
- `location`: str (e.g., "Remote", "San Francisco, CA")
- `coordinates`: tuple or None (e.g., (37.7749, -122.4194))

If coordinates missing, service auto-parses from location string.

## Output

Filtered jobs include:
- `distance_miles`: float or None
- `location_match`: 'remote' | 'within_radius' | 'outside_radius' | 'unknown'

## Example
```python
jobs = [
    {'title': 'Developer', 'location': 'St. Louis, MO', 'coordinates': (38.627, -90.1994)},
    {'title': 'Designer', 'location': 'Remote', 'coordinates': None},
]

service = LocationService()
filtered = service.filter_jobs_by_radius(jobs, 'St. Louis, MO', 50)

for job in filtered:
    print(f"{job['title']}: {job.get('distance_miles')} miles")
# Developer: 0.0 miles
# Designer: None miles
```
