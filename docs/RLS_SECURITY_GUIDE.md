# AgriConnect AI - Row Level Security (RLS) & Access Control Guide

## Overview
AgriConnect AI implements strict PostgreSQL Row Level Security (RLS) policies to guarantee data isolation and privacy across all 5 user roles (`farmer`, `buyer`, `labour`, `expert`, `admin`).

## RLS Enforcement Matrix
| Role | Profiles | Farms & Crops | Marketplace Orders | Job Applications | AI Scans | Admin Panel |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Farmer** | Own Profile | Read/Write | Sell Products / Order | Post Jobs | Own Scans | Restricted |
| **Buyer** | Own Profile | View Crops | Place Orders & Pay | View Jobs | View AI | Restricted |
| **Labour** | Own Profile | Read Public | View | Apply for Jobs | View AI | Restricted |
| **Expert** | Own Profile | Read All | View | View | View & Verify | Restricted |
| **Admin** | Global Read/Write | Global Read/Write | Global Read/Write | Global Read/Write | Global Read/Write | Full Access |

## Security Best Practices
1. **JWT Verification**: FastAPI verifies Supabase Auth tokens on protected endpoints.
2. **Escrow Lock**: Marketplace transactions utilize UPI Escrow status (`escrow_locked` -> `released`).
