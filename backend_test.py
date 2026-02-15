import requests
import sys
import json
import io
from datetime import datetime

class BTechAcademyAPITester:
    def __init__(self, base_url="https://backend-web.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []
        
        # Store created entities for cleanup and further testing
        self.created_entities = {
            'years': [],
            'branches': [],
            'subjects': [],
            'units': [],
            'documents': []
        }

    def log_result(self, test_name, success, details="", response_data=None):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            
        result = {
            'test': test_name,
            'success': success,
            'details': details,
            'response_data': response_data
        }
        self.test_results.append(result)
        
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} - {test_name}")
        if details:
            print(f"    Details: {details}")
        print()

    def run_test(self, name, method, endpoint, expected_status, data=None, files=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}" if not endpoint.startswith('http') else endpoint
        headers = {'Content-Type': 'application/json'}
        if self.token:
            headers['Authorization'] = f'Bearer {self.token}'

        try:
            if method == 'GET':
                response = requests.get(url, headers=headers)
            elif method == 'POST':
                if files:
                    # Remove Content-Type for file uploads
                    headers.pop('Content-Type', None)
                    response = requests.post(url, data=data, files=files, headers=headers)
                else:
                    response = requests.post(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)
            else:
                self.log_result(name, False, f"Unsupported method: {method}")
                return False, {}

            success = response.status_code == expected_status
            response_data = {}
            
            try:
                response_data = response.json()
            except:
                response_data = {"status_code": response.status_code, "text": response.text[:200]}

            details = f"Expected {expected_status}, got {response.status_code}"
            if not success and response.text:
                details += f" - {response.text[:200]}"

            self.log_result(name, success, details, response_data)
            return success, response_data

        except Exception as e:
            self.log_result(name, False, f"Error: {str(e)}")
            return False, {}

    def test_login(self, username="admin", password="admin123"):
        """Test admin login"""
        print("🔐 Testing Authentication...")
        success, response = self.run_test(
            "Admin Login",
            "POST",
            "auth/login",
            200,
            data={"username": username, "password": password}
        )
        
        if success and 'token' in response:
            self.token = response['token']
            print(f"    Token obtained: {self.token[:20]}...")
            return True
        return False

    def test_years_crud(self):
        """Test Years CRUD operations"""
        print("📅 Testing Years Management...")
        
        # Test GET years (public)
        success, years_data = self.run_test("Get Years", "GET", "years", 200)
        
        # Test POST year (protected)
        test_year = {
            "name": "test_year",
            "display_name": f"Test Year {datetime.now().strftime('%H%M%S')}",
            "order": 99
        }
        success, created_year = self.run_test("Create Year", "POST", "years", 200, test_year)
        
        if success and 'id' in created_year:
            self.created_entities['years'].append(created_year['id'])
            
            # Test DELETE year (protected)
            self.run_test(
                "Delete Year", 
                "DELETE", 
                f"years/{created_year['id']}", 
                200
            )

    def test_branches_crud(self):
        """Test Branches CRUD operations"""
        print("🌳 Testing Branches Management...")
        
        # First get available years
        success, years_data = self.run_test("Get Years for Branch Test", "GET", "years", 200)
        
        if not success or not years_data:
            print("    ⚠️ No years available, skipping branch tests")
            return
            
        year_id = years_data[0]['id']
        
        # Test GET branches with year_id
        success, branches_data = self.run_test(
            "Get Branches", 
            "GET", 
            f"branches?year_id={year_id}", 
            200
        )
        
        # Test POST branch (protected)
        test_branch = {
            "year_id": year_id,
            "name": "TEST",
            "display_name": f"Test Branch {datetime.now().strftime('%H%M%S')}",
            "description": "Test branch description",
            "order": 99
        }
        success, created_branch = self.run_test("Create Branch", "POST", "branches", 200, test_branch)
        
        if success and 'id' in created_branch:
            self.created_entities['branches'].append(created_branch['id'])
            
            # Test DELETE branch (protected)
            self.run_test(
                "Delete Branch", 
                "DELETE", 
                f"branches/{created_branch['id']}", 
                200
            )

    def test_subjects_crud(self):
        """Test Subjects CRUD operations"""
        print("📚 Testing Subjects Management...")
        
        # Get available branches
        success, branches_data = self.run_test("Get Branches for Subject Test", "GET", "branches", 200)
        
        if not success or not branches_data:
            print("    ⚠️ No branches available, skipping subject tests")
            return
            
        branch_id = branches_data[0]['id']
        
        # Test GET subjects with branch_id
        success, subjects_data = self.run_test(
            "Get Subjects", 
            "GET", 
            f"subjects?branch_id={branch_id}", 
            200
        )
        
        # Test POST subject (protected)
        test_subject = {
            "branch_id": branch_id,
            "name": "test_subject",
            "display_name": f"Test Subject {datetime.now().strftime('%H%M%S')}",
            "code": "TEST101",
            "order": 99
        }
        success, created_subject = self.run_test("Create Subject", "POST", "subjects", 200, test_subject)
        
        if success and 'id' in created_subject:
            self.created_entities['subjects'].append(created_subject['id'])
            
            # Test DELETE subject (protected)
            self.run_test(
                "Delete Subject", 
                "DELETE", 
                f"subjects/{created_subject['id']}", 
                200
            )

    def test_units_crud(self):
        """Test Units CRUD operations"""
        print("📖 Testing Units Management...")
        
        # Get available subjects
        success, subjects_data = self.run_test("Get Subjects for Unit Test", "GET", "subjects", 200)
        
        if not success or not subjects_data:
            print("    ⚠️ No subjects available, skipping unit tests")
            return
            
        subject_id = subjects_data[0]['id']
        
        # Test GET units with subject_id
        success, units_data = self.run_test(
            "Get Units", 
            "GET", 
            f"units?subject_id={subject_id}", 
            200
        )
        
        # Test POST unit (protected)
        test_unit = {
            "subject_id": subject_id,
            "name": "test_unit",
            "display_name": f"Test Unit {datetime.now().strftime('%H%M%S')}",
            "order": 99
        }
        success, created_unit = self.run_test("Create Unit", "POST", "units", 200, test_unit)
        
        if success and 'id' in created_unit:
            self.created_entities['units'].append(created_unit['id'])
            
            # Test DELETE unit (protected)
            self.run_test(
                "Delete Unit", 
                "DELETE", 
                f"units/{created_unit['id']}", 
                200
            )

    def test_documents_crud(self):
        """Test Documents CRUD operations"""
        print("📄 Testing Documents Management...")
        
        # Get available units
        success, units_data = self.run_test("Get Units for Document Test", "GET", "units", 200)
        
        if not success or not units_data:
            print("    ⚠️ No units available, skipping document tests")
            return
            
        unit_id = units_data[0]['id']
        
        # Test GET documents with unit_id
        success, documents_data = self.run_test(
            "Get Documents", 
            "GET", 
            f"documents?unit_id={unit_id}", 
            200
        )
        
        # Test POST document with external link (using form data)
        test_doc_data = {
            "unit_id": unit_id,
            "title": f"Test External Link {datetime.now().strftime('%H%M%S')}",
            "doc_type": "external_link",
            "external_url": "https://example.com/test"
        }
        success, created_doc = self.run_test(
            "Create Document (External Link)", 
            "POST", 
            "documents", 
            200, 
            data=test_doc_data,
            files={}  # Empty files dict to use form data encoding
        )
        
        if success and 'id' in created_doc:
            self.created_entities['documents'].append(created_doc['id'])
            
            # Test DELETE document (protected)
            self.run_test(
                "Delete Document", 
                "DELETE", 
                f"documents/{created_doc['id']}", 
                200
            )

        # Test POST document with file upload
        test_file_content = "This is a test PDF content for testing file upload functionality"
        test_file = io.BytesIO(test_file_content.encode())
        files = {'file': ('test_document.pdf', test_file, 'application/pdf')}
        
        test_doc_file_data = {
            "unit_id": unit_id,
            "title": f"Test File Upload {datetime.now().strftime('%H%M%S')}",
            "doc_type": "pdf_notes"
        }
        
        success, created_doc_file = self.run_test(
            "Create Document (File Upload)", 
            "POST", 
            "documents", 
            200, 
            data=test_doc_file_data,
            files=files
        )
        
        if success and 'id' in created_doc_file:
            self.created_entities['documents'].append(created_doc_file['id'])
            
            # Test DELETE document with file (protected)
            self.run_test(
                "Delete Document (File)", 
                "DELETE", 
                f"documents/{created_doc_file['id']}", 
                200
            )

    def test_unauthorized_access(self):
        """Test that protected endpoints reject unauthorized access"""
        print("🔒 Testing Unauthorized Access Protection...")
        
        # Temporarily remove token
        original_token = self.token
        self.token = None
        
        # Test unauthorized POST requests
        self.run_test("Unauthorized Create Year", "POST", "years", 403, {"name": "test"})
        self.run_test("Unauthorized Create Branch", "POST", "branches", 403, {"name": "test"})
        self.run_test("Unauthorized Create Subject", "POST", "subjects", 403, {"name": "test"})
        self.run_test("Unauthorized Create Unit", "POST", "units", 403, {"name": "test"})
        self.run_test("Unauthorized Create Document", "POST", "documents", 403, {"title": "test"})
        
        # Restore token
        self.token = original_token

    def run_all_tests(self):
        """Run all backend API tests"""
        print("🚀 Starting B.Tech Academy Backend API Tests")
        print(f"🌐 Base URL: {self.base_url}")
        print("=" * 60)
        
        # Test login first - required for protected endpoints
        if not self.test_login():
            print("❌ Login failed - stopping tests")
            return self.generate_report()
        
        # Test all CRUD operations
        self.test_years_crud()
        self.test_branches_crud() 
        self.test_subjects_crud()
        self.test_units_crud()
        self.test_documents_crud()
        
        # Test security
        self.test_unauthorized_access()
        
        return self.generate_report()

    def generate_report(self):
        """Generate final test report"""
        print("\n" + "=" * 60)
        print("📊 TEST RESULTS SUMMARY")
        print("=" * 60)
        
        success_rate = (self.tests_passed / self.tests_run * 100) if self.tests_run > 0 else 0
        print(f"Tests Run: {self.tests_run}")
        print(f"Tests Passed: {self.tests_passed}")
        print(f"Tests Failed: {self.tests_run - self.tests_passed}")
        print(f"Success Rate: {success_rate:.1f}%")
        
        # Show failed tests
        failed_tests = [r for r in self.test_results if not r['success']]
        if failed_tests:
            print("\n❌ FAILED TESTS:")
            for test in failed_tests:
                print(f"  - {test['test']}: {test['details']}")
        
        return {
            'total_tests': self.tests_run,
            'passed_tests': self.tests_passed,
            'failed_tests': self.tests_run - self.tests_passed,
            'success_rate': success_rate,
            'test_details': self.test_results,
            'failed_tests_details': failed_tests
        }

def main():
    tester = BTechAcademyAPITester()
    results = tester.run_all_tests()
    
    # Return appropriate exit code
    return 0 if results['failed_tests'] == 0 else 1

if __name__ == "__main__":
    sys.exit(main())