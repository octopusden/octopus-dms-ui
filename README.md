# octopus-dms-ui

## Deleting an artifact

An artifact can be deleted only while its component version is **not published**. For a published version
the delete fails with:

> "Delete artifact '…'" failed with error code 400:Bad Request: Version '…' of component '…' is published. … The version must first be unpublished

The UI has no unpublish button yet, so unpublish and publish the version from the browser console of the DMS UI page,
where your login already applies. You need the `PUBLISH_ARTIFACT` permission for steps 1 and 3 and `DELETE_DATA` for step 2.

1. Unpublish the version (replace `<component>` and `<version>`):

   ```js
   fetch('/rest/api/3/components/<component>/versions/<version>/revoke', {method: 'POST', credentials: 'include'})
       .then(r => r.text().then(t => console.log(r.status, t)))
   ```

   Expect `200` and `"published":false`. It fails if the version is part of a published solution.

2. Delete the artifact with its trash icon in the UI.

3. Publish the version again, if it should stay published:

   ```js
   fetch('/rest/api/3/components/<component>/versions/<version>/publish', {method: 'POST', credentials: 'include'})
       .then(r => r.text().then(t => console.log(r.status, t)))
   ```

Notes:

- Do all three steps in one go: until step 3 the version is visible as unpublished.
- Unpublish, delete and publish each send a webhook event to the configured subscribers.
- If the deleted artifact was the version's last one, the version is removed as well, and step 3 fails.
- Calling the DMS service API directly (Swagger or curl) needs an `Authorization: Bearer <JWT>` header; a browser
  login does not apply there. Its `DELETE …/artifacts/{id}` defaults to `dry-run=true`: pass `dry-run=false` to
  actually delete.
