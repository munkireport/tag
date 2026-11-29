<?php

/**
 * Tag_controller class
 *
 * @package munkireport
 * @author AvB
 **/
class Tag_controller extends Module_controller
{
    public function __construct()
    {
        $this->module_path = dirname(__FILE__) .'/';
        $this->view_path = $this->module_path . 'views/';
    }
    
    public function listing()
    {
        // Widget / bookmarks used /module/tag/listing; YAML listing lives here
        redirect('show/listing/tag/tag');
    }
    

    /**
     * Create a Tag
     *
     **/
    public function save()
    {
        $out = array();

        // Sanitize
        $serial_number = post('serial_number');
        $tag = post('tag');
        if ($serial_number and $tag) {
            if (authorized_for_serial($serial_number)) {
                $tag = Tag_model::updateOrCreate(
                    [
                        'serial_number' => $serial_number,
                        'tag' => $tag,
                    ],
                    [
                        'user' => $_SESSION['user'],
                        'timestamp' => time(),
                    ]
                );

                $out = $tag;
            } else {
                $out['status'] = 'error';
                $out['msg'] = 'Not authorized for this serial';
            }
        } else {
            $out['status'] = 'error';
            $out['msg'] = 'Missing data';
        }

        $obj = new View();
        $obj->view('json', array('msg' => $out));
    }

    /**
     * Retrieve data in json format
     *
     **/
    public function retrieve($serial_number = '')
    {
        if (authorized_for_serial($serial_number)) {
            $Tag = Tag_model::where('serial_number', $serial_number)
                ->get()
                ->toArray();
        }
        else{
            $Tag = ['not authorized for this serial_number'];
        }

        $obj = new View();
        $obj->view('json', array('msg' => $Tag));
    }

    /**
     * Delete Tag
     *
     **/
    public function delete($serial_number = '', $id = -1)
    {
        $out = [];

        if (isset($_SERVER['REQUEST_METHOD']) && $_SERVER['REQUEST_METHOD'] !== 'POST') {
            jsonView(['status' => 'error', 'msg' => 'POST required'], 405);
            return;
        }

        $id = (int) $id;
        if ($id < 1) {
            jsonView(['status' => 'error', 'msg' => 'Missing tag id'], 400);
            return;
        }

        if (authorized_for_serial($serial_number)) {
            Tag_model::where('serial_number', $serial_number)
                ->where('id', $id)
                ->delete();
            $out['status'] = 'success';
        } else {
            $out['status'] = 'error';
            $out['msg'] = 'Not authorized for this serial';
        }

        $obj = new View();
        $obj->view('json', array('msg' => $out));
    }
    
    /**
     * Get all defined tags
     *
     * Returns a JSON array with all defined tags, used for typeahead
     *
     **/
    public function all_tags($add_count = false)
    {
        $Tag = Tag_model::selectRaw('tag, count(*) as cnt')
            ->filter()
            ->groupBy('tag')
            ->orderBy('tag', 'asc');

        
            if ($add_count) {
                $out = $Tag->get()->toArray();
            } else {
                $out = $Tag->get()->pluck('tag')->toArray();
            }
        
        $obj = new View();
        $obj->view('json', ['msg' => $out]);
    }
} // END class Tag_controller
