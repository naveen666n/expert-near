#!/bin/bash

# Expert Near - Frontend UI and Integration Test
# Tests the complete user workflow through the web interface

echo "🎨 Expert Near Frontend UI & Integration Test Suite"
echo "==================================================="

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

# Function to test API with detailed output
test_api() {
    local method="$1"
    local endpoint="$2"
    local data="$3"
    local expected="$4"
    
    if [ "$method" = "GET" ]; then
        curl -s "$BACKEND_URL$endpoint"
    else
        curl -s -X "$method" -H "Content-Type: application/json" -d "$data" "$BACKEND_URL$endpoint"
    fi
}

echo ""
echo "🚀 System Health Check"
echo "---------------------"

# Test 1: Backend Health Check
run_test "Backend Health & Status" \
    "curl -s $BACKEND_URL/health" \
    '"status":"healthy"'

# Test 2: Frontend Server Response
run_test "Frontend Server Accessibility" \
    "curl -s -o /dev/null -w '%{http_code}' $FRONTEND_URL" \
    "200"

# Test 3: Frontend Assets Loading
run_test "Frontend Assets & Resources" \
    "curl -s $FRONTEND_URL | grep -o '<script.*main.tsx.*>' | head -1" \
    "main.tsx"

echo ""
echo "🔐 Complete Authentication Workflow"
echo "----------------------------------"

# Test 4: Customer Registration & Login Flow
CUSTOMER_EMAIL="ui-test-customer$(date +%s)@example.com"
CUSTOMER_PASSWORD="testpass123"

echo "Creating customer account: $CUSTOMER_EMAIL"

# Register Customer
REGISTER_RESPONSE=$(test_api "POST" "/api/v1/auth/register/customer" '{
    "firstName": "UI",
    "lastName": "TestCustomer",
    "email": "'"$CUSTOMER_EMAIL"'",
    "password": "'"$CUSTOMER_PASSWORD"'",
    "confirmPassword": "'"$CUSTOMER_PASSWORD"'",
    "agreeTerms": true
}')

if [[ $REGISTER_RESPONSE == *'"success":true'* ]]; then
    echo "✅ PASSED: Customer Registration"
    ((PASSED++))
else
    echo "❌ FAILED: Customer Registration"
    echo "   Response: $REGISTER_RESPONSE"
    ((FAILED++))
fi

# Test Login Flow
LOGIN_RESPONSE=$(test_api "POST" "/api/v1/auth/login" '{
    "email": "'"$CUSTOMER_EMAIL"'",
    "password": "'"$CUSTOMER_PASSWORD"'"
}')

if [[ $LOGIN_RESPONSE == *'"success":true'* && $LOGIN_RESPONSE == *'"token":'* ]]; then
    echo "✅ PASSED: Customer Login Flow"
    ((PASSED++))
    
    # Extract token for authenticated requests
    CUSTOMER_TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"token":"[^"]*"' | sed 's/"token":"\([^"]*\)"/\1/')
    echo "   Token obtained: ${CUSTOMER_TOKEN:0:20}..."
else
    echo "❌ FAILED: Customer Login Flow"
    echo "   Response: $LOGIN_RESPONSE"
    ((FAILED++))
fi

echo ""
echo "👨‍💼 Expert Account Workflow"
echo "---------------------------"

# Test 5: Expert Registration & Login Flow
EXPERT_EMAIL="ui-test-expert$(date +%s)@example.com"
EXPERT_PASSWORD="expertpass123"

echo "Creating expert account: $EXPERT_EMAIL"

# Register Expert
EXPERT_REGISTER_RESPONSE=$(test_api "POST" "/api/v1/auth/register/expert" '{
    "firstName": "UI",
    "lastName": "TestExpert",
    "email": "'"$EXPERT_EMAIL"'",
    "password": "'"$EXPERT_PASSWORD"'",
    "confirmPassword": "'"$EXPERT_PASSWORD"'",
    "businessName": "UI Test Expert Services",
    "businessType": "Testing Services",
    "experience": "2",
    "hourlyRate": "75",
    "agreeTerms": true
}')

if [[ $EXPERT_REGISTER_RESPONSE == *'"success":true'* ]]; then
    echo "✅ PASSED: Expert Registration"
    ((PASSED++))
else
    echo "❌ FAILED: Expert Registration"
    echo "   Response: $EXPERT_REGISTER_RESPONSE"
    ((FAILED++))
fi

# Test Expert Login
EXPERT_LOGIN_RESPONSE=$(test_api "POST" "/api/v1/auth/login" '{
    "email": "'"$EXPERT_EMAIL"'",
    "password": "'"$EXPERT_PASSWORD"'"
}')

if [[ $EXPERT_LOGIN_RESPONSE == *'"success":true'* && $EXPERT_LOGIN_RESPONSE == *'"role":"expert"'* ]]; then
    echo "✅ PASSED: Expert Login & Role Verification"
    ((PASSED++))
    
    # Extract expert token
    EXPERT_TOKEN=$(echo $EXPERT_LOGIN_RESPONSE | grep -o '"token":"[^"]*"' | sed 's/"token":"\([^"]*\)"/\1/')
    echo "   Expert token obtained: ${EXPERT_TOKEN:0:20}..."
else
    echo "❌ FAILED: Expert Login & Role Verification"
    echo "   Response: $EXPERT_LOGIN_RESPONSE"
    ((FAILED++))
fi

echo ""
echo "🔒 Authenticated Endpoints Test"
echo "------------------------------"

# Test 6: Customer Authenticated Endpoint
if [ -n "$CUSTOMER_TOKEN" ]; then
    CUSTOMER_ME_RESPONSE=$(curl -s -H "Authorization: Bearer $CUSTOMER_TOKEN" "$BACKEND_URL/api/v1/auth/me")
    
    if [[ $CUSTOMER_ME_RESPONSE == *'"success":true'* && $CUSTOMER_ME_RESPONSE == *'"role":"customer"'* ]]; then
        echo "✅ PASSED: Customer Authenticated Session"
        ((PASSED++))
    else
        echo "❌ FAILED: Customer Authenticated Session"
        echo "   Response: $CUSTOMER_ME_RESPONSE"
        ((FAILED++))
    fi
else
    echo "❌ FAILED: Customer Authenticated Session - No token available"
    ((FAILED++))
fi

# Test 7: Expert Authenticated Endpoint
if [ -n "$EXPERT_TOKEN" ]; then
    EXPERT_ME_RESPONSE=$(curl -s -H "Authorization: Bearer $EXPERT_TOKEN" "$BACKEND_URL/api/v1/auth/me")
    
    if [[ $EXPERT_ME_RESPONSE == *'"success":true'* && $EXPERT_ME_RESPONSE == *'"role":"expert"'* ]]; then
        echo "✅ PASSED: Expert Authenticated Session"
        ((PASSED++))
    else
        echo "❌ FAILED: Expert Authenticated Session"
        echo "   Response: $EXPERT_ME_RESPONSE"
        ((FAILED++))
    fi
else
    echo "❌ FAILED: Expert Authenticated Session - No token available"
    ((FAILED++))
fi

echo ""
echo "🔐 Session Management Test"
echo "-------------------------"

# Test 8: Logout Functionality
if [ -n "$CUSTOMER_TOKEN" ]; then
    LOGOUT_RESPONSE=$(curl -s -X POST -H "Authorization: Bearer $CUSTOMER_TOKEN" "$BACKEND_URL/api/v1/auth/logout")
    
    if [[ $LOGOUT_RESPONSE == *'"success":true'* ]]; then
        echo "✅ PASSED: Logout Functionality"
        ((PASSED++))
        
        # Verify token is invalid after logout
        INVALID_TOKEN_RESPONSE=$(curl -s -H "Authorization: Bearer $CUSTOMER_TOKEN" "$BACKEND_URL/api/v1/auth/me")
        
        if [[ $INVALID_TOKEN_RESPONSE == *'"success":false'* ]]; then
            echo "✅ PASSED: Token Invalidation After Logout"
            ((PASSED++))
        else
            echo "❌ FAILED: Token Invalidation After Logout"
            echo "   Token should be invalid but still works"
            ((FAILED++))
        fi
    else
        echo "❌ FAILED: Logout Functionality"
        echo "   Response: $LOGOUT_RESPONSE"
        ((FAILED++))
    fi
else
    echo "❌ FAILED: Logout Functionality - No customer token available"
    ((FAILED++))
fi

echo ""
echo "🌐 Frontend Content Verification"
echo "-------------------------------"

# Test 9: Frontend HTML Structure
run_test "Frontend HTML Structure" \
    "curl -s $FRONTEND_URL | grep -E '(html lang|div id=\"root\"|\<title\>)'" \
    "html lang"

# Test 10: Frontend JavaScript Loading
run_test "Frontend JavaScript Resources" \
    "curl -s $FRONTEND_URL | grep 'script.*main.tsx'" \
    "main.tsx"

echo ""
echo "==================================================="
echo "📊 Frontend UI & Integration Test Results Summary"
echo "==================================================="
echo "Total Tests: $((PASSED + FAILED))"
echo "✅ Passed: $PASSED"
echo "❌ Failed: $FAILED"

if [ $FAILED -eq 0 ]; then
    echo ""
    echo "🎉 All UI and integration tests passed!"
    echo ""
    echo "🚀 Complete System Status:"
    echo "   Backend API:  $BACKEND_URL ✅"
    echo "   Frontend Web: $FRONTEND_URL ✅"
    echo "   Authentication Flow: ✅"
    echo "   Customer Registration: ✅"
    echo "   Expert Registration: ✅"
    echo "   Session Management: ✅"
    echo "   Frontend Rendering: ✅"
    echo ""
    echo "🎯 Ready for production deployment!"
    echo ""
    echo "📝 Test Users Created:"
    echo "   Customer: $CUSTOMER_EMAIL"
    echo "   Expert: $EXPERT_EMAIL"
    echo ""
    exit 0
else
    echo ""
    echo "⚠️  $FAILED test(s) failed. System needs attention."
    echo ""
    echo "🔧 Troubleshooting:"
    echo "   1. Check if both servers are running"
    echo "   2. Verify database connections"
    echo "   3. Check network connectivity"
    echo "   4. Review server logs for errors"
    echo ""
    exit 1
fi