#!/bin/bash

echo "Starting deployment verification..."

echo "Checking backend..."
curl -f http://localhost:5002/health/ready

if [ $? -ne 0 ]; then
    echo "Backend health check FAILED!"
    exit 1
fi

echo ""
echo "Checking frontend..."

curl -f http://localhost:8080

if [ $? -ne 0 ]; then
    echo "Frontend check FAILED!"
    exit 1
fi

echo ""
echo "Deployment verification PASSED!"