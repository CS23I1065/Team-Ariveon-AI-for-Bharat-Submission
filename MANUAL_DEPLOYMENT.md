# Manual Deployment Commands - Remove Foreign Keys

## Step 1: SSH into your server
```bash
ssh ubuntu@13.235.133.108
```

## Step 2: Navigate to project
```bash
cd ~/app/mic_mvp
```

## Step 3: Create backup
```bash
cp database/mic_mvp.db database/mic_mvp.db.backup-no-fk-$(date +%Y%m%d-%H%M%S)
```

## Step 4: Apply migration
```bash
cd backend
sqlite3 ../database/mic_mvp.db < database/migrations/007_remove_all_foreign_keys.sql
```

## Step 5: Verify migration
```bash
# Check foreign keys are disabled (should show 0)
sqlite3 ../database/mic_mvp.db "PRAGMA foreign_keys;"

# Count tables
sqlite3 ../database/mic_mvp.db "SELECT COUNT(*) FROM sqlite_master WHERE type='table';"

# Check tutor_sessions structure
sqlite3 ../database/mic_mvp.db "PRAGMA table_info(tutor_sessions);" | grep session_data

# Check evaluations has suggestions column
sqlite3 ../database/mic_mvp.db "PRAGMA table_info(evaluations);" | grep suggestions
```

## Step 6: Restart services
```bash
# Restart agents.py (if running)
sudo systemctl restart agents.service

# Restart Node backend
sudo systemctl restart node-backend.service

# Check status
sudo systemctl status agents.service --no-pager -n 3
sudo systemctl status node-backend.service --no-pager -n 3
```

## Step 7: Test
Navigate to a subtopic in the UI and verify the tutor session loads without errors.

## If something goes wrong - Rollback:
```bash
cd ~/app/mic_mvp
cp database/mic_mvp.db.backup-no-fk-TIMESTAMP database/mic_mvp.db
sudo systemctl restart node-backend.service
```
