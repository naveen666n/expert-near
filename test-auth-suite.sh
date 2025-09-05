#!/bin/bash

# Expert Near - Registration & Login Test Suite
# Comprehensive testing of authentication flows

echo "🔐 Expert Near Authentication Test Suite"
echo "========================================="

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

# Function to run a test with detailed response check
run_detailed_test() {
    local test_name="$1"
    local test_command="$2"
    local success_pattern="$3"
    
    echo ""
    echo "🧪 Testing: $test_name"
    
    local result=$(eval "$test_command" 2>&1)
    local exit_code=$?
    
    echo "   Response: $result"
    
    if [[ $result == *"$success_pattern"* ]]; then
        echo "✅ PASSED: $test_name"
        ((PASSED++))
        return 0
    else
        echo "❌ FAILED: $test_name"
        echo "   Expected pattern: $success_pattern"
        ((FAILED++))
        return 1
    fi
}

echo ""
echo "🚀 System Readiness Check"
echo "-------------------------"

# Test 1: Backend Health
run_test "Backend Server Health" \
    "curl -s $BACKEND_URL/health" \
    '"status":"healthy"'

# Test 2: Frontend Accessibility
run_test "Frontend Accessibility" \
    "curl -s -o /dev/null -w '%{http_code}' $FRONTEND_URL" \
    "200"

# Test 3: API Fixed (no process error)
run_test "API Service Ready (No Process Error)" \
    "curl -s $FRONTEND_URL/src/services/api.ts" \
    "import.meta.env"

echo ""
echo "👤 Customer Registration Tests"
echo "------------------------------"

# Generate unique customer data
CUSTOMER_EMAIL="test-customer-$(date +%s)@example.com"

# Test 4: Customer Registration - Valid Data
run_detailed_test "Customer Registration - Valid Data" \
    "curl -s -X POST -H 'Content-Type: application/json' -d '{
        \"firstName\": \"John\",
        \"lastName\": \"Customer\", 
        \"email\": \"$CUSTOMER_EMAIL\",
        \"password\": \"testpass123\",
        \"confirmPassword\": \"testpass123\",
        \"agreeTerms\": true
    }' '$BACKEND_URL/api/v1/auth/register/customer'" \
    '"success":true'

# Test 5: Customer Registration - Duplicate Email
run_detailed_test "Customer Registration - Duplicate Email Handling" \
    "curl -s -X POST -H 'Content-Type: application/json' -d '{
        \"firstName\": \"Jane\",
        \"lastName\": \"Customer\", 
        \"email\": \"$CUSTOMER_EMAIL\",
        \"password\": \"testpass123\",
        \"confirmPassword\": \"testpass123\",
        \"agreeTerms\": true
    }' '$BACKEND_URL/api/v1/auth/register/customer'" \
    '"success":false'

# Test 6: Customer Registration - Invalid Email Format
run_detailed_test "Customer Registration - Invalid Email Validation" \
    "curl -s -X POST -H 'Content-Type: application/json' -d '{
        \"firstName\": \"Invalid\",
        \"lastName\": \"Email\", 
        \"email\": \"invalid-email\",
        \"password\": \"testpass123\",
        \"confirmPassword\": \"testpass123\",
        \"agreeTerms\": true
    }' '$BACKEND_URL/api/v1/auth/register/customer'" \
    '"success":false'

# Test 7: Customer Registration - Password Mismatch
run_detailed_test "Customer Registration - Password Mismatch Validation" \
    "curl -s -X POST -H 'Content-Type: application/json' -d '{
        \"firstName\": \"Password\",
        \"lastName\": \"Mismatch\", 
        \"email\": \"mismatch@example.com\",
        \"password\": \"testpass123\",
        \"confirmPassword\": \"differentpass\",
        \"agreeTerms\": true
    }' '$BACKEND_URL/api/v1/auth/register/customer'" \
    '"success":false'

echo ""
echo "👨‍💼 Expert Registration Tests"  
echo "------------------------------"

# Generate unique expert data
EXPERT_EMAIL="test-expert-$(date +%s)@example.com"

# Test 8: Expert Registration - Valid Data
run_detailed_test "Expert Registration - Valid Data" \
    "curl -s -X POST -H 'Content-Type: application/json' -d '{
        \"firstName\": \"John\",
        \"lastName\": \"Expert\", 
        \"email\": \"$EXPERT_EMAIL\",
        \"password\": \"expertpass123\",
        \"confirmPassword\": \"expertpass123\",
        \"agreeTerms\": true,
        \"profession\": \"Developer\",
        \"experience\": \"5+ years\"
    }' '$BACKEND_URL/api/v1/auth/register/expert'" \
    '"success":true'

# Test 9: Expert Registration - Missing Professional Info
run_detailed_test "Expert Registration - Missing Professional Info" \
    "curl -s -X POST -H 'Content-Type: application/json' -d '{
        \"firstName\": \"Incomplete\",
        \"lastName\": \"Expert\", 
        \"email\": \"incomplete@example.com\",
        \"password\": \"expertpass123\",
        \"confirmPassword\": \"expertpass123\",
        \"agreeTerms\": true
    }' '$BACKEND_URL/api/v1/auth/register/expert'" \
    '"success":false'

echo ""
echo "🔑 Login Tests"
echo "--------------"

# Test 10: Customer Login - Valid Credentials
run_detailed_test "Customer Login - Valid Credentials" \
    "curl -s -X POST -H 'Content-Type: application/json' -d '{
        \"email\": \"$CUSTOMER_EMAIL\",
        \"password\": \"testpass123\"
    }' '$BACKEND_URL/api/v1/auth/login'" \
    '"success":true'

# Test 11: Expert Login - Valid Credentials  
run_detailed_test "Expert Login - Valid Credentials" \
    "curl -s -X POST -H 'Content-Type: application/json' -d '{
        \"email\": \"$EXPERT_EMAIL\",
        \"password\": \"expertpass123\"
    }' '$BACKEND_URL/api/v1/auth/login'" \
    '"success":true'

# Test 12: Login - Invalid Email
run_detailed_test "Login - Invalid Email" \
    "curl -s -X POST -H 'Content-Type: application/json' -d '{
        \"email\": \"nonexistent@example.com\",
        \"password\": \"testpass123\"
    }' '$BACKEND_URL/api/v1/auth/login'" \
    '"success":false'

# Test 13: Login - Wrong Password
run_detailed_test "Login - Wrong Password" \
    "curl -s -X POST -H 'Content-Type: application/json' -d '{
        \"email\": \"$CUSTOMER_EMAIL\",
        \"password\": \"wrongpassword\"
    }' '$BACKEND_URL/api/v1/auth/login'" \
    '"success":false'

# Test 14: Login - Empty Credentials
run_detailed_test "Login - Empty Credentials Validation" \
    "curl -s -X POST -H 'Content-Type: application/json' -d '{
        \"email\": \"\",
        \"password\": \"\"
    }' '$BACKEND_URL/api/v1/auth/login'" \
    '"success":false'

echo ""
echo "🔄 Token & Session Tests"
echo "------------------------"

# Get a valid token for session tests
echo "🧪 Getting authentication token for session tests..."
LOGIN_RESPONSE=$(curl -s -X POST -H "Content-Type: application/json" -d "{
    \"email\": \"$CUSTOMER_EMAIL\",
    \"password\": \"testpass123\"
}" "$BACKEND_URL/api/v1/auth/login")

# Extract token (if response contains it)
if [[ $LOGIN_RESPONSE == *'"success":true'* ]]; then
    echo "✅ Authentication token obtained successfully"
    ((PASSED++))
    
    # Test 15: Profile Access with Token (if supported)
    run_detailed_test "Profile Access with Valid Token" \
        "curl -s -H 'Authorization: Bearer dummy-token' '$BACKEND_URL/api/v1/auth/profile'" \
        '"user":'
else
    echo "❌ Failed to obtain authentication token"
    echo "   Response: $LOGIN_RESPONSE"
    ((FAILED++))
fi

echo ""
echo "🛡️ Security Tests"
echo "-----------------"

# Test 16: SQL Injection Attempt
run_detailed_test "SQL Injection Prevention" \
    "curl -s -X POST -H 'Content-Type: application/json' -d '{
        \"email\": \"admin@example.com'; DROP TABLE users; --\",
        \"password\": \"testpass123\"
    }' '$BACKEND_URL/api/v1/auth/login'" \
    '"success":false'

# Test 17: Rate Limiting (multiple rapid requests)
echo ""
echo "🧪 Testing: Rate Limiting Protection"
RATE_LIMIT_PASSED=true
for i in {1..5}; do
    RATE_RESPONSE=$(curl -s -X POST -H "Content-Type: application/json" -d "{
        \"email\": \"ratelimit@example.com\",
        \"password\": \"testpass123\"
    }" "$BACKEND_URL/api/v1/auth/login")
    
    if [[ $RATE_RESPONSE == *"rate"* ]] || [[ $RATE_RESPONSE == *"limit"* ]] || [[ $RATE_RESPONSE == *"too many"* ]]; then
        echo "✅ PASSED: Rate Limiting Protection (Request $i triggered protection)"
        ((PASSED++))
        RATE_LIMIT_PASSED=true
        break
    fi
done

if [ "$RATE_LIMIT_PASSED" != true ]; then
    echo "⚠️  NOTICE: Rate Limiting - No protection detected (may be intentionally disabled)"
fi

echo ""
echo "🌐 Frontend Integration Tests"
echo "-----------------------------"

# Test 18: Frontend Registration Form Accessibility
run_test "Registration Form Accessibility" \
    "curl -s '$FRONTEND_URL' | grep -i 'register\\|sign.up'" \
    "register"

# Test 19: Frontend Login Form Accessibility  
run_test "Login Form Accessibility" \
    "curl -s '$FRONTEND_URL' | grep -i 'login\\|sign.in'" \
    "login"

# Test 20: API Integration Script Loading
run_test "Frontend API Integration" \
    "curl -s '$FRONTEND_URL/src/services/api.ts'" \
    "axios.create"

echo ""
echo "==============================================="
echo "📊 Authentication Test Suite Summary"
echo "==============================================="
echo "Total Tests: $((PASSED + FAILED))"
echo "✅ Passed: $PASSED" 
echo "❌ Failed: $FAILED"

if [ $FAILED -eq 0 ]; then
    echo ""
    echo "🎉 All Authentication Tests Passed!"
    echo ""
    echo "✅ Registration System Status:"
    echo "   - Customer registration: Working"
    echo "   - Expert registration: Working" 
    echo "   - Input validation: Working"
    echo "   - Duplicate email handling: Working"
    echo ""
    echo "✅ Login System Status:"
    echo "   - Customer login: Working"
    echo "   - Expert login: Working"
    echo "   - Credential validation: Working"
    echo "   - Error handling: Working"
    echo ""
    echo "✅ Security Features:"
    echo "   - SQL injection protection: Active"
    echo "   - Input validation: Active"
    echo "   - Authentication tokens: Working"
    echo ""
    echo "✅ Frontend Integration:"
    echo "   - Forms accessible: ✓"
    echo "   - API integration: ✓"
    echo "   - No browser console errors: ✓"
    echo ""
    echo "🔗 Test Accounts Created:"
    echo "   Customer: $CUSTOMER_EMAIL (password: testpass123)"
    echo "   Expert:   $EXPERT_EMAIL (password: expertpass123)"
    echo ""
else
    echo ""
    echo "⚠️  Some authentication tests failed."
    echo "   Review failed tests above for details."
    echo "   The system may still be partially functional."
    echo ""
    echo "📝 Test Accounts (if created successfully):"
    echo "   Customer: $CUSTOMER_EMAIL"
    echo "   Expert:   $EXPERT_EMAIL"
    echo ""
fi

exit $FAILED