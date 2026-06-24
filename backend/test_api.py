import urllib.request, json

boundary = '----FormBoundary7MA4YWxkTrZu0gW'
body_parts = [
    ('full_name', 'Saravana Hotel Donor'),
    ('email', 'saravana@hotel.com'),
    ('phone_number', '9876543210'),
    ('password', 'Password123'),
    ('confirm_password', 'Password123'),
    ('donor_type', 'HOTEL'),
    ('organization_name', 'Saravana Bhavan'),
    ('contact_person_name', 'Rajan'),
    ('city', 'Chennai'),
    ('district', 'Chennai'),
    ('state', 'Tamil Nadu'),
    ('pincode', '600001'),
    ('description', 'Leading hotel chain in Chennai'),
]
body = ''
for name, val in body_parts:
    body += f'--{boundary}\r\nContent-Disposition: form-data; name="{name}"\r\n\r\n{val}\r\n'
body += f'--{boundary}--\r\n'
body_bytes = body.encode()

req = urllib.request.Request(
    'http://localhost:8000/auth/register/donor',
    data=body_bytes,
    headers={'Content-Type': f'multipart/form-data; boundary={boundary}'},
    method='POST'
)
try:
    resp = urllib.request.urlopen(req)
    result = json.loads(resp.read())
    print('Donor Register status:', resp.status)
    print('Result:', json.dumps(result, indent=2))
except urllib.error.HTTPError as e:
    body = e.read().decode()
    print('Error:', e.code, body)

# Test volunteer registration
print('\n--- Testing Volunteer Registration ---')
body_parts_v = [
    ('full_name', 'Karthik Volunteer'),
    ('email', 'karthik@volunteer.com'),
    ('phone_number', '9988776655'),
    ('password', 'Password123'),
    ('confirm_password', 'Password123'),
    ('gender', 'MALE'),
    ('date_of_birth', '2000-05-15'),
    ('blood_group', 'O+'),
    ('occupation', 'Student'),
    ('city', 'Chennai'),
    ('state', 'Tamil Nadu'),
    ('pincode', '600025'),
    ('vehicle_type', 'BIKE'),
    ('emergency_contact_name', 'Suresh'),
    ('relationship', 'Father'),
    ('emergency_contact_number', '9876543211'),
    ('availability', '["MORNING","WEEKENDS"]'),
]
body2 = ''
for name, val in body_parts_v:
    body2 += f'--{boundary}\r\nContent-Disposition: form-data; name="{name}"\r\n\r\n{val}\r\n'
body2 += f'--{boundary}--\r\n'

req2 = urllib.request.Request(
    'http://localhost:8000/auth/register/volunteer',
    data=body2.encode(),
    headers={'Content-Type': f'multipart/form-data; boundary={boundary}'},
    method='POST'
)
try:
    resp2 = urllib.request.urlopen(req2)
    result2 = json.loads(resp2.read())
    print('Volunteer Register status:', resp2.status)
    print('Result:', json.dumps(result2, indent=2))
except urllib.error.HTTPError as e:
    print('Error:', e.code, e.read().decode())
