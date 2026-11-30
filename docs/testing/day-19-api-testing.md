# SupportDesk – Manual API Testing Report

## Day 19 | API Testing Using Postman

| Project Information | Details |
|---|---|
| Project Name | SupportDesk |
| Task | Day 19 – Manual API Testing |
| Testing Tool | Postman |
| Testing Type | Manual API Testing |
| Testing Date | 30 November 2026 |
| Total Test Cases | 25 |

---

## 1. Objective

The objective of this task is to perform manual API testing of the SupportDesk backend using Postman.

The testing focuses on verifying API functionality, HTTP methods, status codes, authentication, authorization, input validation, and response handling.

## 2. Scope of Testing

The following modules were covered during testing:

1. Health Check
2. Authentication
3. Ticket Management
4. Customer Module
5. Comments Module
6. Authorization and Validation

## 3. Test Case Execution Details

| Test ID | Test Scenario | HTTP Method | Test Type | Actual Status Code | Result |
|---|---|---|---|---|---|
| TC-01 | GET Health | GET | Positive | 200 OK | PASS |
| TC-02 | Customer Login | POST | Positive | 200 OK | PASS |
| TC-03 | Agent Login | POST | Positive | 200 OK | PASS |
| TC-04 | Admin Login | POST | Positive | 200 OK | PASS |
| TC-05 | Login with Invalid Credentials | POST | Negative | 401 | PASS |
| TC-06 | Get Ticket with Invalid ID | GET | Negative | 400 | PASS |
| TC-07 | Create Ticket with Empty Body | POST | Negative | 400 | PASS |
| TC-08 | Request with Invalid Token | GET | Negative | 401 | PASS |
| TC-09 | Customer Access Other Customer Ticket | GET | Negative | 403 | PASS |
| TC-10 | Customer Add Internal Comment | POST | Negative | 403 | PASS |
| TC-11 | Get All Tickets | GET | Positive | 200 OK | PASS |
| TC-12 | Get Ticket by ID | GET | Positive | 200 OK | PASS |
| TC-13 | Create Ticket | POST | Positive | 201 Created | PASS |
| TC-14 | Update Ticket | Verify actual method | Positive | 200 OK | PASS |
| TC-15 | Partially Update Ticket | PATCH | Positive | 200 OK | PASS |
| TC-16 | Close Ticket | PATCH | Positive | 200 OK | PASS |
| TC-17 | Reopen Ticket | PATCH | Positive | 200 OK | PASS |
| TC-18 | Get My Tickets | GET | Positive | 200 OK | PASS |
| TC-19 | Get My Ticket by ID | GET | Positive | 200 OK | PASS |
| TC-20 | Get Ticket Comments – Customer Module | GET | Positive | 200 OK | PASS |
| TC-21 | Update My Ticket | PATCH | Positive | 200 OK | PASS |
| TC-22 | Add Public Comment | POST | Positive | 201 Created | PASS |
| TC-23 | Add Internal Comment | POST | Positive | 201 Created | PASS |
| TC-24 | Get Ticket Comments – Comments Module | GET | Positive | 200 OK | PASS |
| TC-25 | Customer Add Internal Comment | POST | Negative | 403 Forbidden | PASS |

**Note:** The HTTP method for TC-14 should be replaced with the exact method shown in Postman before submission.

## 4. Test Execution Summary

| Test Metric | Count |
|---|---:|
| Total Test Cases | 25 |
| Positive Test Cases | 18 |
| Negative Test Cases | 7 |
| Passed Status-Code Checks | 25 |
| Failed Status-Code Checks | 0 |

*The results above represent the status codes reported during manual execution.*

## 5. HTTP Status Codes Verified

| Status Code | Description | Test Scenario |
|---|---|---|
| 200 | OK | Successful login, GET and update requests |
| 201 | Created | Successful ticket and comment creation |
| 400 | Bad Request | Invalid ticket ID and empty request body |
| 401 | Unauthorized | Invalid credentials and invalid token |
| 403 | Forbidden | Restricted customer actions |

## 6. Testing Observations

- Customer, Agent and Admin authentication requests were tested.
- Invalid login credentials were tested.
- JWT authentication failure scenarios were tested.
- Ticket creation, retrieval and update operations were tested.
- Ticket close and reopen operations were tested.
- Public and internal comment operations were tested.
- Customer authorization restrictions were tested.
- Invalid input and missing request body scenarios were tested.

The negative-test responses were expected security or validation outcomes and are not classified as application defects.

## 7. Response Validation

Response status codes and response bodies were checked during manual testing.

The following aspects were covered:

- Successful API response handling.
- Authentication and authorization error responses.
- Invalid input handling.
- Ticket and comment operation responses.

## 8. Screenshots and Evidence

Postman screenshots were captured during execution to provide evidence of API testing.

The screenshots include representative successful and unsuccessful API requests and their corresponding responses.

## 9. Bugs and Issues

No confirmed application bugs were recorded from the reported test results.

Authentication setup issues encountered during testing were corrected by using the appropriate environment token variable.

## 10. Conclusion

Manual API testing of the SupportDesk backend was performed using Postman.

A total of 25 test cases were executed across authentication, ticket management, customer, and comments modules.

The observed HTTP status codes were recorded, and positive as well as negative scenarios were tested.

The testing activity provided practical verification of API functionality, authentication, authorization, and input validation.

---

**End of Day 19 API Testing Report**