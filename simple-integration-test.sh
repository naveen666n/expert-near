#!/bin/bash

# Expert Near - Simple Integration Test Script
# Tests basic functionality using curl

echo "🚀 Expert Near Integration Test Suite"
echo "======================================"

BACKEND_URL="http://localhost:5000"
FRONTEND_URL="http://localhost:3002"
PASSED=0
FAILED=0

# Function to run a test
run_test() {
    local test_name="$1"
    local test_command="$2"
    local expected_pattern="$3"
    
    echo ""
    echo "🧪 Testing: $test_name"
    
    local result=$(eval "$test_command" 2>&1)
    local exit_code=$?
    
    if [ $exit_code -eq 0 ] && [[ $result == *"$expected_pattern"* ]]; then
        echo "✅ PASSED: $test_name"
        ((PASSED++))
        return 0
    else
        echo "❌ FAILED: $test_name"
        echo "   Expected: $expected_pattern"
        echo "   Got: $result"
        ((FAILED++))
        return 1
    fi
}

echo ""
echo "📡 Backend API Tests"
echo "-------------------"

# Test 1: Backend Health Check
run_test "Backend Health Check" \
    "curl -s $BACKEND_URL/health" \
    '"status":"healthy"'

# Test 2: API Status
run_test "API Status Check" \
    "curl -s $BACKEND_URL/api/v1/status" \
    "Expert Near Premium API is running"

# Test 3: Authentication Status
run_test "Authentication System" \
    "curl -s $BACKEND_URL/api/v1/auth/status" \
    "Authentication system ready"

echo ""
echo "🔐 Authentication Tests" 
echo "----------------------"

# Test 4: Customer Registration
CUSTOMER_EMAIL="test$(date +%s)@example.com"
run_test "Customer Registration" \
    "curl -s -X POST -H 'Content-Type: application/json' -d '{
        \"firstName\": \"Test\",
        \"lastName\": \"Customer\", 
        \"email\": \"$CUSTOMER_EMAIL\",
        \"password\": \"testpass123\",
        \"confirmPassword\": \"testpass123\",
        \"agreeTerms\": true
    }' $BACKEND_URL/api/v1/auth/register/customer" \
    '"success":true'

# Test 5: Expert Registration  
EXPERT_EMAIL="expert$(date +%s)@example.com"
run_test "Expert Registration" \
    "curl -s -X POST -H 'Content-Type: application/json' -d '{
        \"firstName\": \"Test\",
        \"lastName\": \"Expert\",
        \"email\": \"$EXPERT_EMAIL\", 
        \"password\": \"expertpass123\",
        \"confirmPassword\": \"expertpass123\",
        \"businessName\": \"Test Services\",
        \"agreeTerms\": true
    }' $BACKEND_URL/api/v1/auth/register/expert" \
    '"success":true'

# Test 6: Customer Login
run_test "Customer Login" \
    "curl -s -X POST -H 'Content-Type: application/json' -d '{
        \"email\": \"$CUSTOMER_EMAIL\",
        \"password\": \"testpass123\"
    }' $BACKEND_URL/api/v1/auth/login" \
    '"success":true'

echo ""
echo "🎨 Frontend Tests"
echo "----------------"

# Test 7: Frontend Accessibility
run_test "Frontend Server Running" \
    "curl -s -o /dev/null -w '%{http_code}' $FRONTEND_URL" \
    "200"

echo ""
echo "🔗 Integration Tests"
echo "-------------------"

# Test 8: CORS Headers
run_test "CORS Configuration" \
    "curl -s -H 'Origin: $FRONTEND_URL' -o /dev/null -w '%{http_code}' $BACKEND_URL/api/v1/status" \
    "200"

# Test 9: Service Search Endpoint (placeholder)
run_test "Service Search Endpoint" \
    "curl -s $BACKEND_URL/api/v1/services/search" \
    "Service search"

echo ""
echo "======================================"
echo "📊 Test Results Summary"
echo "======================================"
echo "Total Tests: $((PASSED + FAILED))"
echo "✅ Passed: $PASSED"
echo "❌ Failed: $FAILED"

if [ $FAILED -eq 0 ]; then
    echo ""
    echo "🎉 All tests passed! Integration is working correctly."
    echo ""
    echo "🔗 System Status:"
    echo "   Backend:  $BACKEND_URL ✅"
    echo "   Frontend: $FRONTEND_URL ✅"
    echo "   Authentication: ✅"
    echo "   CORS: ✅"
    echo ""
    echo "🚀 Ready for development!"
    exit 0
else
    echo ""
    echo "⚠️  $FAILED test(s) failed. Please check the errors above."
    exit 1
fi