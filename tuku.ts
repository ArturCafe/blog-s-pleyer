handleSelectAll(): void {
    this.allSelect =
      this.allSelect.length === this.posts.length ? [] : this.posts.map((p) => p._id);
    this.selectChange.emit(this.allSelect);
  }
  
  deleteFetch(): void {
    const selectedIds = this.allSelect.length > 0 ? this.allSelect : this.select;

    if (selectedIds.length === 0) {
      alert('Nu există posturi selectate pentru a fi șterse.');
      return;
    }

    this.postService.deletePosts(selectedIds).subscribe({
      next: (res: any) => {
        if (res.success) {
          // Actualizează deletedPostIds cu selecția curentă
          this.deletedPostIds = selectedIds;

          // Trimite datele către părinte după ce au fost actualizate
          this.sendDataToParent.emit(this.deletedPostIds);

          this.alert?.success?.('Ștergere efectuată cu succes');
          this.allSelect = [];
          this.selectChange.emit([]);
        } else {
          this.alert?.error?.(res.message || 'Eroare la ștergerea posturilor');
        }
      },
      error: (err: any) => {
        console.error("Eroare la ștergerea posturilor:", err);
       
        
      }
    });
  }
