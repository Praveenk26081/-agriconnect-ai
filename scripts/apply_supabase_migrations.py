import os
import sys

def combine_migrations():
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    db_dir = os.path.join(base_dir, 'database')
    
    files = [
        os.path.join(db_dir, 'schema.sql'),
        os.path.join(db_dir, 'migrations', '002_digital_twin_and_iot.sql'),
        os.path.join(db_dir, 'rls_policies.sql'),
        os.path.join(db_dir, 'storage_setup.sql'),
    ]
    
    output_file = os.path.join(db_dir, '000_FULL_SETUP.sql')
    
    with open(output_file, 'w', encoding='utf-8') as out:
        out.write("-- ========================================================\n")
        out.write("-- AGRICONNECT AI - COMPLETE COMBINED SUPABASE SETUP SCRIPT\n")
        out.write("-- Project: vpqrdyhxoxveaorcwtkv\n")
        out.write("-- Contains: Schema, Digital Twin & IoT, RLS, Storage Buckets\n")
        out.write("-- ========================================================\n\n")
        
        for fpath in files:
            if os.path.exists(fpath):
                out.write(f"\n\n-- >>>>>>>>>>>>> START OF {os.path.basename(fpath)} <<<<<<<<<<<<<\n\n")
                with open(fpath, 'r', encoding='utf-8') as inf:
                    out.write(inf.read())
                out.write(f"\n\n-- >>>>>>>>>>>>> END OF {os.path.basename(fpath)} <<<<<<<<<<<<<\n\n")
            else:
                print(f"Warning: {fpath} not found")
                
    print(f"Successfully generated combined migration file: {output_file}")

if __name__ == '__main__':
    combine_migrations()
